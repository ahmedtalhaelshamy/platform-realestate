"use client";

import { useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';

/**
 * ⚡ شريط تحميل رفيع فوق الصفحة: بيظهر أول ما الزائر يدوس على لينك داخلي
 * وبيختفي لما الصفحة الجديدة تفتح. مش بيغيّر أي حاجة في الصفحات نفسها
 * (بدل loading.js اللي كان ممكن يأثر على تحويلات 308 وصفحات 404).
 */
export default function RouteProgress() {
  const pathname = usePathname();
  const [active, setActive] = useState(false);
  const timer = useRef(null);

  // الصفحة الجديدة فتحت: نخفي الشريط
  useEffect(() => {
    setActive(false);
    if (timer.current) clearTimeout(timer.current);
  }, [pathname]);

  useEffect(() => {
    const onClick = (e) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = e.target instanceof Element ? e.target.closest('a[href]') : null;
      if (!a || a.target === '_blank' || a.hasAttribute('download')) return;
      let url;
      try { url = new URL(a.href, window.location.href); } catch { return; }
      if (url.origin !== window.location.origin) return;
      if (url.pathname === window.location.pathname) return; // نفس الصفحة أو لينك #
      setActive(true);
      if (timer.current) clearTimeout(timer.current);
      // أمان: لو حاجة منعت التنقل، الشريط ميفضلش ظاهر
      timer.current = setTimeout(() => setActive(false), 10000);
    };
    document.addEventListener('click', onClick, true);
    return () => {
      document.removeEventListener('click', onClick, true);
      if (timer.current) clearTimeout(timer.current);
    };
  }, []);

  if (!active) return null;
  return (
    <div className="fixed top-0 inset-x-0 z-[9999] h-[3px] pointer-events-none" aria-hidden="true">
      <div className="h-full bg-[#C02026] route-progress-bar" />
      <style>{`
        .route-progress-bar { width: 0; animation: route-progress 8s cubic-bezier(.1,.7,.3,1) forwards; }
        @keyframes route-progress { 0% { width: 0; } 10% { width: 35%; } 100% { width: 90%; } }
      `}</style>
    </div>
  );
}
