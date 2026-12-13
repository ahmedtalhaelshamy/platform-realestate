'use client';

import { Children, useState } from 'react';
import Link from 'next/link';

/**
 * شبكة "عرض المزيد": بتعرض أول `initial` عنصر وبعدها `step` في كل ضغطة.
 * - الـ children بيجوا جاهزين من السيرفر (نفس كروت المشاريع بدون أي تغيير في شكلها).
 * - `links`: روابط كل العناصر كروابط حقيقية في الـ HTML (داخل <details>) عشان جوجل يوصل لكل مشروع
 *   حتى لو العناصر مش معروضة لسه. بتختفي بعد ما كل العناصر تتعرض.
 */
export default function LoadMoreGrid({
  children,
  className = '',
  initial = 12,
  step = 12,
  links = [],
  lang = 'ar',
  indexLabelAr = 'كل المشاريع',
  indexLabelEn = 'All projects',
  moreLabelAr = 'عرض المزيد',
  moreLabelEn = 'Load more',
}) {
  const isAr = lang === 'ar';
  const items = Children.toArray(children);
  const [visible, setVisible] = useState(initial);
  const remaining = Math.max(items.length - visible, 0);

  return (
    <>
      <div className={className}>{items.slice(0, visible)}</div>

      {remaining > 0 && (
        <div className="flex justify-center mt-16">
          <button
            type="button"
            onClick={() => setVisible((v) => v + step)}
            className="bg-brand-dark text-white px-12 py-6 rounded-[2rem] font-black uppercase text-xs tracking-widest hover:bg-brand-red transition-all shadow-xl active:scale-95 outline-none focus-visible:ring-4 focus-visible:ring-brand-red/30"
          >
            {isAr ? `${moreLabelAr} (${remaining})` : `${moreLabelEn} (${remaining})`}
          </button>
        </div>
      )}

      {remaining > 0 && links.length > 0 && (
        <details className="mt-12 max-w-5xl mx-auto text-start">
          <summary className="cursor-pointer text-[11px] font-black uppercase tracking-widest text-slate-400 hover:text-brand-red">
            {isAr ? `${indexLabelAr} (${links.length})` : `${indexLabelEn} (${links.length})`}
          </summary>
          <ul className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-2 text-sm font-bold text-slate-600">
            {links.map((l) => (
              <li key={l.href}>
                <Link prefetch={false} href={l.href} className="hover:text-brand-red transition-colors">{l.label}</Link>
              </li>
            ))}
          </ul>
        </details>
      )}
    </>
  );
}
