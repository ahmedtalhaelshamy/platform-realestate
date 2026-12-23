// طلبات العملاء من فورم المشروع وفورم تواصل معنا. بتتحفظ في Sanity بتاع Platform وتتقري من الـ Studio بس.

/** النقطة في الـ id هي اللي بتخلي المستند مش ظاهر لأي حد من غير login أو token */
export const LEAD_ID_PREFIX = 'private.lead.'
export const LEAD_TYPE = 'lead'

export const LEAD_KINDS = ['project', 'contact']
export const LEAD_PREFERRED_TIMES = ['morning', 'evening', 'any']

// [الاسم، الساعات] بتوقيت مصر. الساعات بتظهر في فورم المشروع بس
export const LEAD_TIME_LABELS = {
  ar: { morning: ['صباحاً', '10 ص - 2 م'], evening: ['مساءً', '5 - 9 م'], any: ['أي وقت', ''] },
  en: { morning: ['Morning', '10am-2pm'], evening: ['Evening', '5-9pm'], any: ['Anytime', ''] },
}

/** الاسم اللي الفريق بيشوفه في الـ Studio والإيميل: زي ما الزائر شافه */
export function leadTimeLabel(value, kind) {
  const [name, hours] = LEAD_TIME_LABELS.ar[value] ?? []
  if (!name) return ''
  return kind === 'project' && hours ? `${name} (${hours})` : name
}

export const LEAD_STATUSES = [
  { value: 'new', title: 'جديد' },
  { value: 'contacted', title: 'تم التواصل' },
  { value: 'interested', title: 'مهتم' },
  { value: 'notInterested', title: 'غير مهتم' },
]

/** الفورم لازم يفضل مفتوح المدة دي على الأقل: البوت بيبعت فوراً */
export const LEAD_MIN_FILL_MS = 3000

export const SITE_URL = 'https://platformrealestate.co'
