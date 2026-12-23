// كل اللي محتاجه API الطلبات على السيرفر. ولا حاجة من هنا توصل للمتصفح، وبيانات العميل مابتتكتبش في الـ logs
// ولا في الإيميل.
import 'server-only'
import { createHash, randomBytes } from 'node:crypto'
import { createClient } from 'next-sanity'
import { client as readClient } from '@/sanity/client'

const TURNSTILE_VERIFY = 'https://challenges.cloudflare.com/turnstile/v0/siteverify'

/** مفتاح الموقع لو كل المتغيرات موجودة، وإلا null والموقع يفضل زي ما كان من غير فورم */
export function getLeadFormSiteKey() {
  const { SANITY_WRITE_TOKEN, TURNSTILE_SECRET_KEY, NEXT_PUBLIC_TURNSTILE_SITE_KEY } = process.env
  return SANITY_WRITE_TOKEN && TURNSTILE_SECRET_KEY && NEXT_PUBLIC_TURNSTILE_SITE_KEY ? NEXT_PUBLIC_TURNSTILE_SITE_KEY : null
}

/** العميل الوحيد اللي بيكتب. الـ token بيفضل على السيرفر */
export function getWriteClient() {
  return createClient({ ...readClient.config(), token: process.env.SANITY_WRITE_TOKEN, useCdn: false })
}

export async function verifyTurnstile(token, ip) {
  if (!token) return false
  const body = new URLSearchParams({ secret: process.env.TURNSTILE_SECRET_KEY, response: token, ...(ip !== 'unknown' && { remoteip: ip }) })
  try {
    const response = await fetch(TURNSTILE_VERIFY, { method: 'POST', body })
    return response.ok && (await response.json()).success === true
  } catch {
    return false
  }
}

export const clientIp = (request) => request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || request.headers.get('x-real-ip') || 'unknown'

/** بصمة (hash) فقط: حتى عداد المحاولات مابيحتفظش بعنوان الزائر أو رقمه */
const limitKey = (scope, value) => `platform:${scope}:${createHash('sha256').update(`${value}:${process.env.SANITY_WRITE_TOKEN}`).digest('hex').slice(0, 32)}`

const memoryHits = new Map()

/** Upstash لو متظبط. من غيره العد لكل نسخة سيرفر لوحدها */
export async function isWithinLimit(scope, value, { limit, windowSeconds }) {
  const key = limitKey(scope, value)
  const { UPSTASH_REDIS_REST_URL: url, UPSTASH_REDIS_REST_TOKEN: token } = process.env
  if (!url || !token) {
    const now = Date.now()
    const entry = memoryHits.get(key)
    const current = entry && entry.resetAt > now ? entry : { count: 0, resetAt: now + windowSeconds * 1000 }
    current.count += 1
    memoryHits.set(key, current)
    return current.count <= limit
  }
  try {
    const response = await fetch(`${url}/pipeline`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
      body: JSON.stringify([['INCR', key], ['EXPIRE', key, windowSeconds, 'NX']]),
    })
    // لو العداد واقع، Turnstile لسه واقف قدام الفورم
    if (!response.ok) return true
    const [{ result }] = await response.json()
    return result <= limit
  } catch {
    return true
  }
}

/** إيميل للفريق من غير أي بيانات عميل. لو فشل، الطلب محفوظ بالفعل */
export async function notifyTeam({ subject, text }) {
  const { RESEND_API_KEY: key, LEAD_NOTIFY_EMAIL: to, LEAD_FROM_EMAIL: from } = process.env
  const recipients = String(to ?? '').split(',').map((address) => address.trim()).filter(Boolean)
  if (!key || !from || !recipients.length) return
  try {
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ from, to: recipients, subject, text }),
    })
    if (!response.ok) console.error('[lead] notification email refused:', response.status)
  } catch {
    console.error('[lead] notification email failed')
  }
}

const CODE_LETTERS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
export const newLeadCode = () => `L-${[...randomBytes(6)].map((byte) => CODE_LETTERS[byte % CODE_LETTERS.length]).join('')}`
