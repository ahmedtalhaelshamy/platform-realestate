'use client';

import { useState, useEffect, useRef, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link'; 
import { 
  Search, MapPin, Building2, LayoutGrid, X, ArrowUpRight,
  Home, ShoppingBag, Briefcase, Stethoscope, Palmtree,
  Loader2, Navigation, Target
} from 'lucide-react';

import useServerSearch from '@/hooks/useServerSearch';

const TYPE_CONFIG = {
  residential: { icon: Home, color: 'text-emerald-700', bg: 'bg-emerald-50', ar: 'سكني', en: 'Residential' },
  commercial: { icon: ShoppingBag, color: 'text-amber-700', bg: 'bg-amber-50', ar: 'تجاري', en: 'Commercial' },
  administrative: { icon: Briefcase, color: 'text-blue-700', bg: 'bg-blue-50', ar: 'إداري', en: 'Admin' },
  medical: { icon: Stethoscope, color: 'text-rose-700', bg: 'bg-rose-50', ar: 'طبي', en: 'Medical' },
  coastal: { icon: Palmtree, color: 'text-cyan-700', bg: 'bg-cyan-50', ar: 'ساحلي', en: 'Coastal' },
  default: { icon: LayoutGrid, color: 'text-slate-600', bg: 'bg-slate-100', ar: 'مشروع', en: 'Project' }
};

// مقارنة الأسماء: حروف صغيرة، من غير تشكيل ولا تطويل، وتوحيد الألف والياء والتاء المربوطة والمسافات
const normName = (v) => String(v).toLowerCase().replace(/[\u064B-\u0652\u0640]/g, '').replace(/[أإآ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه').replace(/\s+/g, ' ').trim();

export default function SearchBar({ lang }) {
  const router = useRouter();
  const isAr = lang === 'ar';
  const dropdownRef = useRef(null);
  const noticeRef = useRef(null);

  const [query, setQuery] = useState('');
  const [isFocused, setIsFocused] = useState(false);
  // الطلب الأول بيتم عند أول تركيز على خانة البحث، والبحث نفسه على السيرفر (مخزّن) مش من Sanity في المتصفح
  const [activated, setActivated] = useState(false);
  const { data: results, loading, settledQuery } = useServerSearch(query, activated);
  // لما ندوس بحث/Enter ومفيش أي نتيجة: نعرض رسالة "مفيش نتائج" بدل ما نفتح قائمة مش مفلترة
  const [noMatchFor, setNoMatchFor] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // تتبع الكلمات البحثية في GA4
  const trackSearch = (searchTerm) => {
    if (typeof window !== 'undefined' && window.gtag && searchTerm.trim()) {
      window.gtag('event', 'search', { search_term: searchTerm.trim() });
    }
  };

  // تجهيز الحقول المعروضة حسب لغة الواجهة
  const data = useMemo(() => {
    const pick = (ar, en) => (isAr ? (ar || en) : (en || ar));
    return {
      projects: (results.projects || []).map(p => ({
        ...p,
        titleDisplay: pick(p.titleAr, p.titleEn),
        districtDisplay: p.districtNameAr || p.districtNameEn || 'N/A',
      })),
      developers: (results.developers || []).map(d => ({ ...d, nameDisplay: pick(d.nameAr, d.nameEn) })),
      districts: (results.districts || []).map(d => ({ ...d, nameDisplay: pick(d.nameAr, d.nameEn) })),
      areas: (results.areas || []).map(a => ({ ...a, nameDisplay: pick(a.nameAr, a.nameEn) })),
    };
  }, [results, isAr]);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) setIsFocused(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // 🚀 الفلترة بتتم على السيرفر (في اللغتين وبتوحيد الحروف)، هنا بس تحديد عدد العناصر المعروضة
  const nq = normName(query);
  const suggestions = useMemo(() => ({
    projects: (nq ? data.projects.filter((p) => [p.titleAr, p.titleEn].some((t) => t && normName(t).includes(nq))) : data.projects).slice(0, 5),
    developers: data.developers.slice(0, 3),
    districts: data.districts.slice(0, 3),
    areas: data.areas.slice(0, 3),
  }), [data, nq]);

  const q = query.trim();
  const hasMatches = suggestions.projects.length + suggestions.developers.length + suggestions.districts.length + suggestions.areas.length > 0;
  const noResults = q.length > 0 && ((settledQuery === q && !loading && !hasMatches) || noMatchFor === q);
  // على الموبايل (خصوصًا الرئيسية) القائمة بتبقى تحت الشاشة: نطلّع رسالة "مفيش نتائج" في المتناول
  useEffect(() => {
    if (noResults && isFocused) noticeRef.current?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }, [noResults, isFocused]);
  const placesFirst = q.length > 0 && suggestions.districts.length + suggestions.areas.length > 0;
  const showDropdown = isFocused && (query.length > 0 || data.projects.length > 0);

  // بحث/Enter: نروح لأعلى اقتراح (مشروع ثم منطقة ثم مطور). لو مفيش نتيجة نفضل في الصفحة ونعرض الرسالة.
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!q || submitting) return;
    trackSearch(q);
    setSubmitting(true);
    try {
      let found = settledQuery === q ? results : null;
      if (!found) {
        const res = await fetch(`/api/search/?q=${encodeURIComponent(q)}`);
        found = res.ok ? await res.json() : null;
      }
      // 1) منطقة (district) أو موقع (location) اسمها فيه النص (مطابق أو جزئي، عربي أو إنجليزي): نروح لصفحتها، والـdistrict أولًا
      // 2) مطور اسمه مطابق تمامًا  3) مشروع النص في اسمه هو (مش بسبب اسم منطقته)  4) مطور اسمه فيه النص
      const exactDev = (found?.developers || []).find((x) => x?.slug && [x.nameAr, x.nameEn].some((n) => n && normName(n) === nq));
      const ownProject = (found?.projects || []).find((x) => x?.slug && [x.titleAr, x.titleEn].some((t) => t && normName(t).includes(nq)));
      const d = found?.districts?.[0]; const a = found?.areas?.[0]; const dev = found?.developers?.[0];
      const href = d?.slug ? `/${lang}/districts/${d.slug}/` : a?.slug ? `/${lang}/locations/${a.slug}/`
        : exactDev ? `/${lang}/developers/${exactDev.slug}/` : ownProject ? `/${lang}/projects/${ownProject.slug}/` : dev?.slug ? `/${lang}/developers/${dev.slug}/` : null;
      if (href) { setIsFocused(false); router.push(href); }
      else { setNoMatchFor(q); setIsFocused(true); }
    } catch (err) {
      setNoMatchFor(q); setIsFocused(true);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="w-full max-w-5xl mx-auto px-4 relative z-[1000] -mt-10 md:-mt-14" ref={dropdownRef}>
      
      <form 
        onSubmit={handleSubmit}
        className={`bg-white/95 backdrop-blur-xl p-2 md:p-3 rounded-[3rem] transition-all duration-500 flex items-center overflow-visible shadow-2xl focus-within:ring-2 focus-within:ring-[#C02026] ${isFocused ? 'ring-2 ring-[#C02026]' : ''}`}
      >
        <div className={`flex items-center justify-center ps-4 md:ps-8 transition-colors ${isFocused ? 'text-[#C02026]' : 'text-slate-400'}`}>
          {(loading || submitting) ? <Loader2 size={24} className="animate-spin opacity-30" /> : <Search size={28} strokeWidth={2.5} />}
        </div>

        <input
          type="text"
          value={query}
          onFocus={() => { setIsFocused(true); setActivated(true); }}
          onChange={(e) => setQuery(e.target.value)}
          style={{ outline: 'none' }}
          placeholder={isAr ? 'ابحث عن منطقة، كمبوند، أو مطور...' : 'Search area, compound, or titan...'}
          className="w-full bg-transparent border-none outline-none ring-0 focus:ring-0 px-6 py-4 md:py-6 text-lg md:text-xl text-slate-900 font-extrabold placeholder:text-slate-400 italic tracking-tight leading-relaxed"
        />

        {query && (
          <button aria-label={isAr ? "مسح البحث" : "Clear search"} type="button" onClick={() => setQuery('')} className="p-3 text-slate-400 hover:text-red-500 transition-colors">
            <X size={22} />
          </button>
        )}

        <button type="submit" className="hidden md:flex bg-[#C02026] text-white px-12 py-5 rounded-[2rem] font-black items-center gap-3 hover:bg-slate-950 transition-all shadow-xl uppercase italic tracking-widest active:scale-95 shrink-0">
          {isAr ? 'بحث' : 'Find'}
        </button>
      </form>

      {showDropdown && (
        <div className="absolute top-full inset-x-4 mt-6 bg-white/98 backdrop-blur-3xl rounded-[3.5rem] shadow-premium border border-slate-50 overflow-hidden animate-in fade-in slide-in-from-top-4 duration-500 text-start">
          {noResults ? (
            <div ref={noticeRef} role="status" aria-live="polite" className="p-10 md:p-14 text-center space-y-3">
              <Search size={36} className="mx-auto text-slate-300" aria-hidden="true" />
              <p className="text-xl md:text-2xl font-black text-slate-900">{isAr ? 'لا توجد مشاريع مطابقة' : 'No projects found'}</p>
              <p className="text-sm md:text-base font-bold text-slate-500">
                {isAr ? `لا توجد نتائج لـ «${q}». جرّب اسمًا آخر أو جزءًا من الاسم.` : `Nothing matches "${q}". Try another name or a part of the name.`}
              </p>
            </div>
          ) : (
          <div className="max-h-[60vh] overflow-y-auto p-8 md:p-12 flex flex-col gap-12 custom-scrollbar">
            
            {(!query || suggestions.projects.length > 0) && (
            <div className={`space-y-6 ${placesFirst ? 'order-2' : 'order-1'}`}>
              <h4 className="text-[10px] font-black text-[#C02026] uppercase flex items-center gap-3 tracking-[0.5em] italic opacity-60">
                <Target size={16} /> {query ? (isAr ? 'المشاريع المطابقة' : 'Top Matches') : (isAr ? 'مشاريع مقترحة' : 'Spotlight')}
              </h4>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {(query ? suggestions.projects : data.projects.slice(0, 6)).map(p => {
                  const type = TYPE_CONFIG[p.projectType] || TYPE_CONFIG.default;
                  return (
                    <Link prefetch={false} key={p._id} href={`/${lang}/projects/${p.slug}/`} onClick={() => setIsFocused(false)} className="flex items-center gap-5 p-5 rounded-3xl bg-slate-50/50 hover:bg-white hover:shadow-2xl border border-transparent hover:border-red-100 transition-all group">
                      <div className={`w-14 h-14 rounded-2xl flex items-center justify-center shrink-0 shadow-sm ${type.bg} ${type.color} group-hover:scale-110 transition-transform`}>
                        <type.icon size={24} aria-hidden="true" />
                      </div>
                      <div className="flex-1 min-w-0 ps-2">
                        {/* 🚀 عرض الاسم بناءً على اللغة المحددة */}
                        <span className="block font-black text-slate-950 group-hover:text-[#C02026] text-lg leading-tight mb-1 italic tracking-tight truncate">
                          {p.titleDisplay}
                        </span>
                        <div className="flex items-center gap-2">
                            <MapPin size={12} className="text-slate-400" />
                            <span className="text-[10px] text-slate-500 font-bold uppercase tracking-widest truncate">{p.districtDisplay}</span>
                        </div>
                      </div>
                      <ArrowUpRight size={20} className="text-slate-300 group-hover:text-[#C02026] transition-all transform group-hover:ltr:translate-x-1 group-hover:rtl:-translate-x-1 group-hover:-translate-y-1 shrink-0 rtl:-scale-x-100" />
                    </Link>
                  )
                })}
              </div>
            </div>
            )}

            <div className={`grid grid-cols-1 md:grid-cols-3 gap-10 md:gap-8 text-start ${placesFirst ? 'order-1' : 'order-2 border-t border-slate-50 pt-10'}`}>
                <div className="space-y-6">
                  <h4 className="text-[10px] font-black text-slate-500 uppercase tracking-[0.4em] italic flex items-center gap-3 ps-2">
                    <Navigation size={14} /> {isAr ? 'أهم المناطق' : 'Prime Hubs'}
                  </h4>
                  <div className="flex flex-wrap gap-2">
                    {(query ? suggestions.districts : data.districts.slice(0, 6)).map(d => (
                      <Link prefetch={false} key={d._id} href={`/${lang}/districts/${d.slug}/`} onClick={() => setIsFocused(false)} className="px-5 py-3 bg-slate-50 rounded-2xl text-[11px] font-black text-slate-600 hover:bg-[#C02026] hover:text-white transition-all uppercase tracking-tighter italic border border-slate-100">
                        {d.nameDisplay}
                      </Link>
                    ))}
                  </div>
                </div>
                <div className="space-y-6">
                  <h4 className="text-[10px] font-black text-slate-500 uppercase tracking-[0.4em] italic flex items-center gap-3 ps-2">
                    <MapPin size={14} /> {isAr ? 'المناطق الاستثمارية' : 'Hotspots'}
                  </h4>
                  <div className="flex flex-wrap gap-2">
                    {(query ? suggestions.areas : data.areas.slice(0, 6)).map(a => (
                      <Link prefetch={false} key={a._id} href={`/${lang}/locations/${a.slug}/`} onClick={() => setIsFocused(false)} className="px-5 py-3 bg-slate-50 rounded-2xl text-[11px] font-black text-slate-600 hover:bg-[#C02026] hover:text-white transition-all uppercase tracking-tighter italic border border-slate-100">
                        {a.nameDisplay}
                      </Link>
                    ))}
                  </div>
                </div>
                <div className="space-y-6">
                  <h4 className="text-[10px] font-black text-slate-500 uppercase tracking-[0.4em] italic flex items-center gap-3 ps-2">
                    <Building2 size={14} /> {isAr ? 'المطورون' : 'Titans'}
                  </h4>
                  <div className="flex flex-wrap gap-2">
                    {(query ? suggestions.developers : data.developers.slice(0, 6)).map(dev => (
                      <Link prefetch={false} key={dev._id} href={`/${lang}/developers/${dev.slug}/`} onClick={() => setIsFocused(false)} className="px-5 py-3 bg-white border-2 border-slate-50 rounded-2xl text-[11px] font-black text-slate-900 hover:border-[#C02026] hover:text-[#C02026] transition-all italic">
                        {dev.nameDisplay}
                      </Link>
                    ))}
                  </div>
                </div>
            </div>

          </div>
          )}
          
          <div className="p-6 bg-slate-950 text-center">
             <Link href={`/${lang}/projects/`} className="text-[10px] font-black text-white/50 hover:text-white uppercase tracking-[0.5em] transition-colors">
                {isAr ? 'استكشف كافة العقارات المتاحة' : 'Discover full market portfolio'}
             </Link>
          </div>
        </div>
      )}
      
      <style dangerouslySetInnerHTML={{ __html: `
        .shadow-premium { box-shadow: 0 60px 120px -20px rgba(0,0,0,0.2); }
        .custom-scrollbar::-webkit-scrollbar { width: 4px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: rgba(0,0,0,0.1); border-radius: 10px; }
      `}} />
    </div>
  );
}