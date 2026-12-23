// تنظيف وفحص بيانات الفورم: في المتصفح للرد السريع وعلى السيرفر كفحص حقيقي. بس الحقول المذكورة هنا بتعدي.
import { LEAD_KINDS, LEAD_PREFERRED_TIMES } from '@/constants/leads'
import { normalizePhone } from './phone'

const NAME_MIN = 2
const NAME_MAX = 80
const MESSAGE_MAX = 500
const SOURCE_MAX = 200
const SLUG = /^[A-Za-z0-9_-]{1,96}$/

const text = (value, max) => String(value ?? '').trim().replace(/\s+/g, ' ').slice(0, max)

function cleanSource(raw) {
  const source = raw && typeof raw === 'object' ? raw : {}
  const field = (name) => text(source[name], SOURCE_MAX)
  return {
    utmSource: field('utmSource'),
    utmMedium: field('utmMedium'),
    utmCampaign: field('utmCampaign'),
    utmContent: field('utmContent'),
    utmTerm: field('utmTerm'),
    hasGclid: source.hasGclid === true,
    hasFbclid: source.hasFbclid === true,
    referrer: field('referrer'),
    landingPage: field('landingPage'),
  }
}

export function cleanLead(raw) {
  const data = raw ?? {}
  const kind = LEAD_KINDS.includes(data.kind) ? data.kind : 'project'
  return {
    kind,
    lang: data.lang === 'en' ? 'en' : 'ar',
    projectSlug: kind === 'project' && SLUG.test(String(data.projectSlug ?? '')) ? String(data.projectSlug) : '',
    name: text(data.name, NAME_MAX),
    phone: String(data.phone ?? '').slice(0, 30),
    message: String(data.message ?? '').trim().slice(0, MESSAGE_MAX),
    preferredTime: LEAD_PREFERRED_TIMES.includes(data.preferredTime) ? data.preferredTime : '',
    source: cleanSource(data.source),
  }
}

/** @returns {Record<string, string>} حقل ← كود الخطأ. فاضي لو الطلب سليم */
export function validateLead(lead) {
  const errors = {}
  if (!lead.name) errors.name = 'required'
  else if (lead.name.length < NAME_MIN) errors.name = 'nameShort'
  if (!lead.phone.trim()) errors.phone = 'required'
  else if (!normalizePhone(lead.phone)) errors.phone = 'invalidPhone'
  if (lead.kind === 'project' && !lead.projectSlug) errors.project = 'generic'
  return errors
}
