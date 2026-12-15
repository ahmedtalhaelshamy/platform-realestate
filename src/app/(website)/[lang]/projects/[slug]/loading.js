// شاشة تحميل خفيفة لصفحة المشروع: بتظهر فوراً بعد الضغط على الكارت
// لحد ما محتوى الصفحة يوصل، بنفس شكل الهيرو وشريط الأرقام عشان مفيش قفزة.
export default function ProjectLoading() {
  return (
    <main className="bg-white" aria-busy="true" aria-live="polite">
      <span className="sr-only">Loading…</span>

      {/* الهيرو */}
      <section className="relative h-[75vh] w-full bg-slate-900 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-900/40 to-transparent" />
        <div className="absolute inset-0 flex flex-col justify-end pb-20 px-4 md:px-8">
          <div className="max-w-[1440px] mx-auto w-full space-y-4 animate-pulse">
            <div className="h-4 w-48 rounded-full bg-white/10" />
            <div className="h-6 w-28 rounded-full bg-[#C02026]/40" />
            <div className="h-10 md:h-16 w-3/4 max-w-3xl rounded-2xl bg-white/15" />
            <div className="h-10 w-40 rounded-xl bg-white/10" />
          </div>
        </div>
      </section>

      {/* شريط الأرقام */}
      <section className="relative z-20 -mt-12 max-w-[1300px] mx-auto px-4">
        <div className="bg-white rounded-[2.5rem] shadow-2xl border border-slate-100 grid grid-cols-2 lg:grid-cols-6 p-8 gap-y-8 animate-pulse">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="flex flex-col items-center gap-2 px-4">
              <div className="h-5 w-5 rounded bg-slate-100" />
              <div className="h-2.5 w-16 rounded-full bg-slate-100" />
              <div className="h-5 w-24 rounded-full bg-slate-200" />
            </div>
          ))}
        </div>
      </section>

      {/* أول جزء من المحتوى */}
      <section className="max-w-[1440px] mx-auto px-4 md:px-8 mt-20 mb-24 space-y-4 animate-pulse">
        <div className="h-8 w-64 rounded-2xl bg-slate-100" />
        <div className="h-4 w-full rounded-full bg-slate-100" />
        <div className="h-4 w-11/12 rounded-full bg-slate-100" />
        <div className="h-4 w-4/5 rounded-full bg-slate-100" />
      </section>
    </main>
  );
}
