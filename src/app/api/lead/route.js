// طلب من فورم المشروع أو تواصل معنا: فحص الزائر (حقل مخفي، وقت الملء، حد المحاولات، Turnstile) ثم البيانات،
// ثم الحفظ كمستند خاص في Sanity. اسم المشروع ورابط الصفحة من السيرفر مش من الزائر.
import { randomUUID } from 'node:crypto'
import { NextResponse } from 'next/server'
import { LEAD_ID_PREFIX, LEAD_MIN_FILL_MS, LEAD_TYPE, SITE_URL, leadTimeLabel } from '@/constants/leads'
import { cleanLead, validateLead } from '@/lib/leads/lead'
import { normalizePhone } from '@/lib/leads/phone'
import { clientIp, getLeadFormSiteKey, getWriteClient, isWithinLimit, newLeadCode, notifyTeam, verifyTurnstile } from '@/lib/leads/server'
import { client as readClient } from '@/sanity/client'

const NO_STORE = { 'Cache-Control': 'no-store' }
const refuse = (error, status, extra = {}) => NextResponse.json({ error, ...extra }, { status, headers: NO_STORE })

// المنشور فقط (العميل العام مابيشوفش drafts)
const PROJECT_QUERY = `*[_type == "project" && slug.current == $slug][0]{ _id, titleAr, titleEn }`

export async function POST(request) {
  if (!getLeadFormSiteKey()) return refuse('unavailable', 503)

  const body = await request.json().catch(() => null)
  if (!body) return refuse('generic', 400)
  // البوت بس هو اللي بيملا الحقل المخفي أو بيبعت فوراً
  const openedFor = Date.now() - Number(body.openedAt)
  if (body.website || !Number.isFinite(openedFor) || openedFor < LEAD_MIN_FILL_MS) return refuse('verify', 400)

  const ip = clientIp(request)
  if (!(await isWithinLimit('lead', ip, { limit: 5, windowSeconds: 3600 }))) return refuse('rate', 429)
  if (!(await verifyTurnstile(body.turnstileToken, ip))) return refuse('verify', 400)

  const lead = cleanLead(body.data)
  const errors = validateLead(lead)
  if (Object.keys(errors).length) return refuse('generic', 400, { fields: errors })
  const phone = normalizePhone(lead.phone)
  if (!(await isWithinLimit('lead-phone', `${phone}:${lead.projectSlug || lead.kind}`, { limit: 3, windowSeconds: 86400 }))) return refuse('rate', 429)

  let project = null
  if (lead.kind === 'project') {
    try {
      project = await readClient.fetch(PROJECT_QUERY, { slug: lead.projectSlug })
    } catch (error) {
      console.error('[lead] project lookup failed:', error?.statusCode ?? error?.message)
      return refuse('unavailable', 503)
    }
    if (!project) return refuse('generic', 400)
  }

  const code = newLeadCode()
  const timeLabel = leadTimeLabel(lead.preferredTime, lead.kind)
  try {
    await getWriteClient().create({
      _id: `${LEAD_ID_PREFIX}${randomUUID()}`,
      _type: LEAD_TYPE,
      code,
      kind: lead.kind,
      status: 'new',
      submittedAt: new Date().toISOString(),
      lang: lead.lang,
      name: lead.name,
      phone,
      message: lead.message,
      preferredTime: lead.preferredTime,
      preferredTimeLabel: timeLabel,
      ...(project && {
        // weak: المشروع يفضل ينفع يتمسح، والاسم محفوظ زي ما كان يوم الطلب
        project: { _type: 'reference', _ref: project._id, _weak: true },
        projectSlug: lead.projectSlug,
        projectNameAr: project.titleAr,
        projectNameEn: project.titleEn,
      }),
      pageUrl: `${SITE_URL}/${lead.lang}/${project ? `projects/${lead.projectSlug}` : 'contact'}/`,
      source: lead.source,
    })
  } catch (error) {
    // 401 أو 403 هنا معناها SANITY_WRITE_TOKEN غلط أو ملغي أو من غير صلاحية كتابة
    console.error('[lead] save failed:', error?.statusCode ?? error?.message)
    return refuse('unavailable', 503)
  }

  const about = project ? `بخصوص ${project.titleAr}` : 'من صفحة تواصل معنا'
  await notifyTeam({
    subject: `طلب جديد ${code} ${about}`,
    text: `وصل طلب برقم ${code} ${about}.\n${timeLabel ? `الوقت المفضل للتواصل: ${timeLabel}\n` : ''}راجعه من Studio ← طلبات العملاء: ${SITE_URL}/studio/`,
  })

  return NextResponse.json({ code }, { headers: NO_STORE })
}
