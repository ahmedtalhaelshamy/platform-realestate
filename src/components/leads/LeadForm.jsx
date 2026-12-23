'use client';

// فورم "اطلب الأسعار وخطة السداد" في صفحة المشروع
import { useState } from 'react';
import Link from 'next/link';
import { CheckCircle, Loader2, MessageCircle } from 'lucide-react';
import TurnstileWidget from './TurnstileWidget';
import { useLeadSubmit } from './useLeadSubmit';
import { LEAD_ERRORS } from '@/lib/leads/messages';
import { getPageContext, trackEvent } from '@/lib/analytics';

const FIELD = 'w-full bg-white text-slate-900 rounded-2xl border-2 border-slate-200 px-5 py-4 text-base font-bold focus:border-[#C02026] focus:outline-none';

export default function LeadForm({ siteKey, lang, projectSlug, projectName, whatsappLink }) {
  const isAr = lang === 'ar';
  const t = LEAD_ERRORS[isAr ? 'ar' : 'en'];
  const [values, setValues] = useState({ name: '', phone: '', message: '' });
  const [website, setWebsite] = useState('');
  const { status, errors, code, active, activate, setToken, resetKey, submit } = useLeadSubmit();

  const change = (e) => setValues((v) => ({ ...v, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    const saved = await submit({ kind: 'project', lang, projectSlug, ...values }, website);
    if (!saved) return;
    // بعد الحفظ فقط، ومن غير أي بيانات شخصية
    const ctx = getPageContext();
    trackEvent('generate_lead', { lead_method: 'lead_form', form_location: 'project_page', page_type: ctx.page_type, page_path: ctx.page_path, language: ctx.language, project_name: projectName });
  };

  const error = (field) => errors[field] && <p role="alert" className="mt-2 text-sm font-bold text-[#C02026]">{t[errors[field]] || t.generic}</p>;

  return (
    <section id="lead-form" className="scroll-mt-28 my-10 rounded-[2.5rem] border border-slate-100 bg-slate-50 p-6 md:p-10 text-start">
      {status === 'done' ? (
        <div role="status" className="py-6 text-center space-y-4">
          <CheckCircle size={48} className="mx-auto text-green-600" />
          <p className="text-xl font-black text-slate-900">{isAr ? 'تم استلام طلبك، وسيتواصل معك فريق المبيعات قريباً' : 'We received your request. Our sales team will contact you'}</p>
          <p className="text-sm font-bold text-slate-500">{isAr ? 'رقم الطلب' : 'Request number'}: <span dir="ltr">{code}</span></p>
          <a href={whatsappLink} target="_blank" rel="noopener noreferrer" data-ga-location="lead_success" className="inline-flex items-center gap-3 rounded-2xl bg-[#25D366] px-8 py-4 font-black text-white">
            <MessageCircle size={20} /> {isAr ? 'أو تابع عبر واتساب' : 'Or continue on WhatsApp'}
          </a>
        </div>
      ) : (
        <>
          <h2 className="text-2xl md:text-4xl font-black text-slate-900">{isAr ? 'اطلب الأسعار وخطة السداد' : 'Request prices and payment plan'}</h2>
          <p className="mt-3 font-medium text-slate-500">{projectName}</p>
          <form onSubmit={handleSubmit} onFocus={activate} noValidate className="mt-6 space-y-4">
            <div>
              <label htmlFor="lead-name" className="mb-2 block text-sm font-black text-slate-700">{isAr ? 'الاسم' : 'Name'} *</label>
              <input id="lead-name" name="name" autoComplete="name" required maxLength={80} value={values.name} onChange={change} className={FIELD} />
              {error('name')}
            </div>
            <div>
              <label htmlFor="lead-phone" className="mb-2 block text-sm font-black text-slate-700">{isAr ? 'رقم الهاتف' : 'Mobile number'} *</label>
              <input id="lead-phone" name="phone" type="tel" inputMode="tel" autoComplete="tel" required maxLength={30} dir="ltr" value={values.phone} onChange={change} className={`${FIELD} ${isAr ? 'text-right' : 'text-left'}`} />
              {error('phone')}
            </div>
            <div>
              <label htmlFor="lead-message" className="mb-2 block text-sm font-black text-slate-700">{isAr ? 'رسالتك (اختياري)' : 'Message (optional)'}</label>
              <textarea id="lead-message" name="message" rows={3} maxLength={500} value={values.message} onChange={change} className={`${FIELD} resize-none`} />
            </div>
            {/* حقل مخفي: البوت بس هو اللي بيملاه */}
            <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" value={website} onChange={(e) => setWebsite(e.target.value)} className="hidden" />
            {active && <TurnstileWidget siteKey={siteKey} lang={lang} onToken={setToken} resetKey={resetKey} />}
            {error('form')}
            <button type="submit" disabled={status === 'sending'} className="flex w-full items-center justify-center gap-3 rounded-2xl bg-[#C02026] px-6 py-5 text-base font-black text-white disabled:opacity-60">
              {status === 'sending' && <Loader2 size={20} className="animate-spin" />}
              {isAr ? 'إرسال الطلب' : 'Send request'}
            </button>
            <p className="text-xs font-medium text-slate-500">
              {isAr ? 'نستخدم بياناتك للتواصل معك بخصوص طلبك. ' : 'We use your details only to contact you about your request. '}
              <Link href={`/${lang}/privacy/`} className="font-bold underline">{isAr ? 'سياسة الخصوصية' : 'Privacy policy'}</Link>
            </p>
          </form>
        </>
      )}
    </section>
  );
}
