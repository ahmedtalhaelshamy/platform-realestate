// طلبات العملاء من فورم المشروع وفورم تواصل معنا. بتتحفظ في Sanity بتاع Platform وتتقري من الـ Studio بس.

/** النقطة في الـ id هي اللي بتخلي المستند مش ظاهر لأي حد من غير login أو token */
export const LEAD_ID_PREFIX = 'private.lead.'
export const LEAD_TYPE = 'lead'

export const LEAD_KINDS = ['project', 'contact']
export const LEAD_PREFERRED_TIMES = ['morning', 'evening', 'any']

export const LEAD_STATUSES = [
  { value: 'new', title: 'جديد' },
  { value: 'contacted', title: 'تم التواصل' },
  { value: 'interested', title: 'مهتم' },
  { value: 'notInterested', title: 'غير مهتم' },
]

/** الفورم لازم يفضل مفتوح المدة دي على الأقل: البوت بيبعت فوراً */
export const LEAD_MIN_FILL_MS = 3000

export const SITE_URL = 'https://platformrealestate.co'
