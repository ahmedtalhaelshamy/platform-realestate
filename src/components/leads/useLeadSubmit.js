'use client';

// إرسال الطلب للسيرفر: مشترك بين فورم المشروع وفورم تواصل معنا
import { useCallback, useEffect, useRef, useState } from 'react';
import { cleanLead, validateLead } from '@/lib/leads/lead';
import { readLeadSource } from '@/lib/leads/source';

export function useLeadSubmit() {
  const [status, setStatus] = useState('idle'); // idle | sending | done | failed
  const [errors, setErrors] = useState({});
  const [code, setCode] = useState('');
  const [active, setActive] = useState(false); // سكريبت Turnstile بيتحمل بس لما الزائر يبدأ يكتب
  const token = useRef(null);
  const setToken = useCallback((value) => { token.current = value; }, []);
  const [resetKey, setResetKey] = useState(0);
  const openedAt = useRef(0);
  useEffect(() => { openedAt.current = Date.now(); }, []);

  const activate = useCallback(() => setActive(true), []);

  /** @returns {Promise<boolean>} true لو الطلب اتحفظ */
  const submit = async (data, website) => {
    if (status === 'sending') return false;
    const fieldErrors = validateLead(cleanLead(data));
    setErrors(fieldErrors);
    if (Object.keys(fieldErrors).length) return false;
    setStatus('sending');
    // لو الزائر ضغط قبل ما تحقق Turnstile يخلص، نستناه بدل ما نطلب منه يضغط تاني
    setActive(true);
    for (let waited = 0; !token.current && waited < 10000; waited += 200) await new Promise((resolve) => setTimeout(resolve, 200));
    if (!token.current) { setErrors({ form: 'wait' }); setStatus('failed'); return false; }

    try {
      const response = await fetch('/api/lead/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ data: { ...data, source: readLeadSource() }, turnstileToken: token.current, openedAt: openedAt.current, website }),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok || !result.code) {
        setErrors({ ...result.fields, form: result.error || 'generic' });
        setStatus('failed');
        // كل token بيشتغل مرة واحدة
        token.current = null;
        setResetKey((key) => key + 1);
        return false;
      }
      setCode(result.code);
      setStatus('done');
      return true;
    } catch {
      setErrors({ form: 'generic' });
      setStatus('failed');
      token.current = null;
      setResetKey((key) => key + 1);
      return false;
    }
  };

  return { status, errors, code, active, activate, setToken, resetKey, submit };
}
