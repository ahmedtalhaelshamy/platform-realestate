"use client";

import { useEffect, useRef, useState } from 'react';

/**
 * ⚡ بيأجل الجزء التقيل (سلايدر / أنيميشن) لحد ما الزائر يقرب منه وهو بينزل في الصفحة.
 * قبل كده بيعرض `fallback` خفيف (لينكات عادية في الـ HTML عشان جوجل يشوفها).
 */
export default function WhenNearView({ children, fallback = null, rootMargin = '600px 0px', className, minHeight }) {
  const ref = useRef(null);
  const [near, setNear] = useState(false);

  useEffect(() => {
    if (near) return;
    const el = ref.current;
    if (!el) return;
    if (typeof IntersectionObserver === 'undefined') { setNear(true); return; }
    const io = new IntersectionObserver((entries) => {
      if (entries.some((e) => e.isIntersecting)) {
        setNear(true);
        io.disconnect();
      }
    }, { rootMargin });
    io.observe(el);
    return () => io.disconnect();
  }, [near, rootMargin]);

  return (
    <div ref={ref} className={className} style={!near && minHeight ? { minHeight } : undefined}>
      {near ? children : fallback}
    </div>
  );
}
