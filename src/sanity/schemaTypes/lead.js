// طلبات العملاء. بتتعمل من API الموقع فقط بـ id بيبدأ بـ private.lead. (مش ظاهر للـ public API).
// ممنوع الإنشاء اليدوي والنسخ من الـ Studio (sanity.config.js) لأن النسخة هتاخد id عام.
import { LEAD_STATUSES } from '../../constants/leads'

const readOnly = (name, title, type = 'string', extra = {}) => ({ name, title, type, readOnly: true, ...extra })

const lead = {
  name: 'lead',
  title: 'طلب عميل',
  type: 'document',
  // تغيير الحالة بيتحفظ على طول من غير publish
  liveEdit: true,
  fields: [
    { name: 'status', title: 'الحالة', type: 'string', options: { list: LEAD_STATUSES, layout: 'radio', direction: 'horizontal' } },
    { name: 'teamNote', title: 'ملاحظات الفريق', type: 'text', rows: 3 },
    readOnly('name', 'الاسم'),
    readOnly('phone', 'رقم الهاتف'),
    readOnly('message', 'رسالة العميل', 'text'),
    readOnly('preferredTimeLabel', 'الوقت المفضل للتواصل'),
    readOnly('preferredTime', 'كود الوقت المفضل', 'string', { hidden: true }),
    readOnly('code', 'رقم الطلب'),
    readOnly('submittedAt', 'وقت الإرسال', 'datetime'),
    readOnly('kind', 'نوع النموذج'),
    readOnly('lang', 'اللغة'),
    readOnly('project', 'المشروع', 'reference', { to: [{ type: 'project' }], weak: true }),
    readOnly('projectSlug', 'slug المشروع'),
    readOnly('projectNameAr', 'اسم المشروع (عربي)'),
    readOnly('projectNameEn', 'اسم المشروع (إنجليزي)'),
    readOnly('pageUrl', 'رابط الصفحة', 'url'),
    readOnly('source', 'المصدر', 'object', {
      fields: [
        { name: 'utmSource', type: 'string' },
        { name: 'utmMedium', type: 'string' },
        { name: 'utmCampaign', type: 'string' },
        { name: 'utmContent', type: 'string' },
        { name: 'utmTerm', type: 'string' },
        { name: 'hasGclid', type: 'boolean' },
        { name: 'hasFbclid', type: 'boolean' },
        { name: 'referrer', type: 'string' },
        { name: 'landingPage', type: 'string' },
      ],
    }),
  ],
  orderings: [{ title: 'الأحدث', name: 'newest', by: [{ field: 'submittedAt', direction: 'desc' }] }],
  preview: {
    select: { name: 'name', phone: 'phone', status: 'status', project: 'projectNameAr', at: 'submittedAt', time: 'preferredTimeLabel' },
    prepare: ({ name, phone, status, project, at, time }) => ({
      title: `${name ?? ''} · ${phone ?? ''}`,
      subtitle: [LEAD_STATUSES.find((s) => s.value === status)?.title, project ?? 'تواصل معنا', time, at?.slice(0, 10)].filter(Boolean).join(' · '),
    }),
  },
}

export default lead
