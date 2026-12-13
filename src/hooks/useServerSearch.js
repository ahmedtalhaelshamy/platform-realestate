'use client';

import { useEffect, useState } from 'react';

const EMPTY = { projects: [], developers: [], districts: [], areas: [] };

/**
 * بحث من الـ API بتاعنا (السيرفر بيفلتر ومخزّن) بدل تحميل كل المشاريع في المتصفح.
 * enabled=false ← مفيش طلبات (مثلاً قبل أول تركيز على خانة البحث).
 */
export default function useServerSearch(query, enabled = true, delay = 200) {
  const [data, setData] = useState(EMPTY);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!enabled) return undefined;
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const res = await fetch(`/api/search/?q=${encodeURIComponent(query.trim())}`, { signal: controller.signal });
        if (res.ok) setData(await res.json());
      } catch (error) {
        if (error?.name !== 'AbortError') console.error('Search error:', error);
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }, query.trim() ? delay : 0);
    return () => { controller.abort(); clearTimeout(timer); };
  }, [query, enabled, delay]);

  return { data, loading };
}
