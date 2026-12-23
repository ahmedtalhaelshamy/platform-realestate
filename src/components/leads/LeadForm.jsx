'use client';

// فورم "اطلب الأسعار وخطة السداد" في صفحة المشروع
import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Building2, CheckCircle, Loader2, MessageCircle, ShieldCheck } from 'lucide-react';
import TurnstileWidget from './TurnstileWidget';
import { useLeadSubmit } from './useLeadSubmit';
import { LEAD_ERRORS } from '@/lib/leads/messages';
import { LEAD_TIME_LABELS } from '@/constants/leads';
import { getPageContext, trackEvent } from '@/lib/analytics';

const FIELD = 'h-14 w-full rounded-2xl border-2 border-slate-200 bg-slate-50 px-5 text-base font-bold text-slate-900 placeholder:font-medium placeholder:text-slate-400 focus:border-[#C02026] focus:bg-white focus:outline-none';
const LABEL = 'mb-2 block text-sm font-black text-slate-800';

export default function LeadForm({ siteKey, lang, projectSlug, projectName, projectImage, whatsappLink }) {
  const isAr = lang === 'ar';
  const t = LEAD_ERRORS[isAr ? 'ar' : 'en'];
  const times = Object.entries(LEAD_TIME_LABELS[isAr ? 'ar' : 'en']);
  const [values, setValues] = useState({ name: '', phone: '', message: '', preferredTime: '' });
  const [website, setWebsite] = useState('');
  const { status, errors, code, active, activate, setToken, resetKey, submit } = useLeadSubmit();

  const change = (e) => setValues((v) => ({ ...v, [e.target.name]: e.target.value }));
  // ضغطة تانية على نفس الاختيار بتلغيه (الحقل اختياري)
  const pickTime = (time) => setValues((v) => ({ ...v, preferredTime: v.preferredTime === time ? '' : time }));
  // +20 بيظهر للأرقام المصرية، ويختفي لو الزائر كتب كود دولة بنفسه
  const international = /^\s*(\+|00)/.test(values.phone);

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
    <section id="lead-form" className="scroll-mt-28 my-10 overflow-hidden rounded-[2.5rem] border border-slate-100 bg-white text-start shadow-2xl">
      <header className="relative overflow-hidden bg-slate-950 p-6 md:p-10">
        <div className="absolute -top-24 -end-24 h-64 w-64 rounded-full bg-[#C02026]/25 blur-3xl" aria-hidden="true" />
        <div className="relative flex items-center gap-4 md:gap-6">
          <div className="relative flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-2xl border-2 border-white/15 bg-white/10 md:h-24 md:w-24">
            {projectImage ? <Image src={projectImage} alt={projectName} fill sizes="96px" className="object-cover" /> : <Building2 size={32} className="text-white/60" aria-hidden="true" />}
          </div>
          <div className="min-w-0">
            <p className="text-sm font-black text-[#ff6b70]">{projectName}</p>
            <h2 className="mt-1 text-xl font-black leading-snug text-white md:text-3xl">{isAr ? 'اطلب الأسعار وخطة السداد' : 'Request prices and payment plan'}</h2>
          </div>
        </div>
        <p className="relative mt-5 flex items-center gap-2 text-sm font-bold text-slate-300">
          <ShieldCheck size={18} className="shrink-0 text-emerald-400" aria-hidden="true" />
          {isAr ? 'يرد عليك مستشار عقاري خلال ساعات العمل' : 'A property consultant will get back to you during working hours'}
        </p>
      </header>

      <div className="p-6 md:p-10">
        {status === 'done' ? (
          <div role="status" className="space-y-4 py-6 text-center">
            <CheckCircle size={48} className="mx-auto text-green-600" />
            <p className="text-xl font-black text-slate-900">{isAr ? 'تم استلام طلبك، وسيتواصل معك فريق المبيعات قريباً' : 'We received your request. Our sales team will contact you'}</p>
            <p className="text-sm font-bold text-slate-500">{isAr ? 'رقم الطلب' : 'Request number'}: <span dir="ltr">{code}</span></p>
            <a href={whatsappLink} target="_blank" rel="noopener noreferrer" data-ga-location="lead_success" className="inline-flex min-h-14 items-center gap-3 rounded-2xl bg-[#25D366] px-8 py-4 font-black text-white">
              <MessageCircle size={20} /> {isAr ? 'أو تابع عبر واتساب' : 'Or continue on WhatsApp'}
            </a>
          </div>
        ) : (
          <form onSubmit={handleSubmit} onFocus={activate} noValidate className="space-y-5">
            <div className="grid gap-5 md:grid-cols-2">
              <div>
                <label htmlFor="lead-name" className={LABEL}>{isAr ? 'الاسم' : 'Name'} <span className="text-[#C02026]">*</span></label>
                <input id="lead-name" name="name" autoComplete="name" required maxLength={80} value={values.name} onChange={change} className={FIELD} />
                {error('name')}
              </div>
              <div>
                <label htmlFor="lead-phone" className={LABEL}>{isAr ? 'رقم الهاتف' : 'Mobile number'} <span className="text-[#C02026]">*</span></label>
                <div dir="ltr" className="flex h-14 overflow-hidden rounded-2xl border-2 border-slate-200 bg-slate-50 focus-within:border-[#C02026] focus-within:bg-white">
                  {!international && <span className="flex shrink-0 items-center border-r-2 border-slate-200 px-4 text-base font-black text-slate-500">+20</span>}
                  <input id="lead-phone" name="phone" type="tel" inputMode="tel" autoComplete="tel" required maxLength={30} placeholder="10 1234 5678" aria-describedby="lead-phone-hint" value={values.phone} onChange={change} className="h-full w-full min-w-0 bg-transparent px-4 text-left text-base font-bold text-slate-900 outline-none placeholder:font-medium placeholder:text-slate-400" />
                </div>
                <p id="lead-phone-hint" className="mt-2 text-xs font-medium text-slate-500">{isAr ? 'من خارج مصر؟ ابدأ الرقم بعلامة + ثم رمز الدولة' : 'Outside Egypt? Start with + and your country code'}</p>
                {error('phone')}
              </div>
            </div>
            <div role="group" aria-labelledby="lead-time-label">
              <p id="lead-time-label" className={LABEL}>{isAr ? 'الوقت المفضل للتواصل بتوقيت القاهرة (اختياري)' : 'Preferred contact time, Cairo time (optional)'}</p>
              <div className="grid grid-cols-3 gap-2 md:gap-3">
                {times.map(([time, [name, hours]]) => (
                  <button key={time} type="button" aria-pressed={values.preferredTime === time} onClick={() => pickTime(time)}
                    className={`flex min-h-16 flex-col items-center justify-center rounded-2xl border-2 px-1 py-2 text-center transition-colors ${values.preferredTime === time ? 'border-[#C02026] bg-[#C02026] text-white shadow-lg' : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-slate-300'}`}>
                    <span className="text-sm font-black">{name}</span>
                    {hours && <span className="mt-1 text-[11px] font-bold opacity-80">({hours})</span>}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label htmlFor="lead-message" className={LABEL}>{isAr ? 'رسالتك (اختياري)' : 'Message (optional)'}</label>
              <textarea id="lead-message" name="message" rows={2} maxLength={500} value={values.message} onChange={change} className={`${FIELD} h-auto resize-none py-4`} />
            </div>
            {/* حقل مخفي: البوت بس هو اللي بيملاه */}
            <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" value={website} onChange={(e) => setWebsite(e.target.value)} className="hidden" />
            {active && <TurnstileWidget siteKey={siteKey} lang={lang} onToken={setToken} resetKey={resetKey} />}
            {error('form')}
            <button type="submit" disabled={status === 'sending'} className="flex h-16 w-full items-center justify-center gap-3 rounded-2xl bg-[#C02026] px-6 text-lg font-black text-white shadow-xl shadow-[#C02026]/25 transition-colors hover:bg-[#a51b20] disabled:opacity-60">
              {status === 'sending' && <Loader2 size={20} className="animate-spin" />}
              {isAr ? 'إرسال الطلب' : 'Send request'}
            </button>
            <p className="text-center text-xs font-medium text-slate-500">
              {isAr ? 'نستخدم بياناتك للتواصل معك بخصوص طلبك. ' : 'We use your details only to contact you about your request. '}
              <Link href={`/${lang}/privacy/`} className="font-bold underline">{isAr ? 'سياسة الخصوصية' : 'Privacy policy'}</Link>
            </p>
          </form>
        )}
      </div>
    </section>
  );
}
