'use client';

// بيسجل مصدر الزيارة مرة واحدة (UTM / الموقع المُحيل / أول صفحة) علشان يتبعت مع الطلب بعدين
import { useEffect } from 'react';
import { captureLeadSource } from '@/lib/leads/source';

export default function LeadSourceCapture() {
  useEffect(captureLeadSource, []);
  return null;
}
