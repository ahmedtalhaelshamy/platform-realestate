import type { NextConfig } from "next";

/** * 🚀 Platform Real Estate - Next.js Configuration (Next.js 15)
 * تم التعديل لحل مشكلة "loader does not implement width" 
 * وتفعيل الربط الكامل مع Bunny.net CDN
 * وإضافة توجيه الدومين الأساسي للغة العربية مع الحفاظ على الـ Trailing Slash
 */

const nextConfig: NextConfig = {
  // ✅ تم الإبقاء عليها true بناءً على طلبك للحفاظ على الصفحات المتفهرسة بـ Slash
  trailingSlash: true,
  poweredByHeader: false,

  images: {
    // ✅ تفعيل الـ Custom Loader المسئول عن تحويل الروابط لـ Bunny مع المقاسات
    loader: 'custom',
    loaderFile: './bunnyLoader.ts', 
    
    // تعريف المقاسات المعتمدة لضمان توليد srcset سليم
    deviceSizes: [640, 750, 828, 1080, 1200, 1920],
    imageSizes: [16, 32, 48, 64, 96, 128, 256, 384],
    
    // السماح بالدومينات المطلوبة (للاحتياط)
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'cdn.sanity.io',
        pathname: '/**', 
      },
      {
        protocol: 'https',
        hostname: 'platform-images.b-cdn.net',
        pathname: '/**', 
      }
    ],
  },

  // تسريع الـ Build وتجاهل أخطاء التايب سكريبت غير الحرجة
  typescript: {
    ignoreBuildErrors: true,
  },

  // تحسينات السيو بناءً على تقارير Ahrefs (Redirects)
  async redirects() {
    return [
      // 🚀 التحويل السحري: توجيه الدومين الأساسي حاف إلى النسخة العربية فوراً بالـ Slash
      { source: '/', destination: '/ar/', permanent: true },
      
      // الحفاظ على الـ Slash في نهاية كل الروابط كما طلبت تماماً لمنع أخطاء الـ Build
      { source: '/ar/about/', destination: '/ar/about-us/', permanent: true },
      { source: '/en/about/', destination: '/en/about-us/', permanent: true },
      { source: '/ar/locations/fifth-settlement/', destination: '/ar/districts/fifth-settlement/', permanent: true },
      { source: '/en/locations/fifth-settlement/', destination: '/en/districts/fifth-settlement/', permanent: true },

      // 🔁 404 → أقرب صفحة حالية (GSC + crawl، Dec 2026). قواعد ثابتة بالمسار الكامل بدون wildcards.
      // أي رابط محذوف مش هنا بيفضل 404 عمداً. الخريطة: seo-agent/sites/platform.redirects.json
      { source: '/en/projects/mayan/', destination: '/en/projects/mayan-shorouk/', permanent: true },
      { source: '/ar/projects/mayan/', destination: '/ar/projects/mayan-shorouk/', permanent: true },
      { source: '/en/projects/orbis/', destination: '/en/developers/orbis/', permanent: true },
      { source: '/ar/developers/location/', destination: '/ar/developers/locations/', permanent: true },
      { source: '/ar/developers/dubai/', destination: '/ar/developers/dubai-misr/', permanent: true },
      { source: '/en/projects/chapters/', destination: '/en/projects/chapters-residence/', permanent: true },
      { source: '/en/projects/artea/', destination: '/en/projects/artea-mall/', permanent: true },
      { source: '/ar/projects/orbis/', destination: '/ar/developers/orbis/', permanent: true },
      { source: '/ar/projects/west-leaves/', destination: '/ar/projects/leaves-west/', permanent: true },
      { source: '/en/projects/hyde-park/', destination: '/en/developers/hyde-park-real-estate-developer/', permanent: true },
      { source: '/ar/projects/artea/', destination: '/ar/projects/artea-mall/', permanent: true },
      { source: '/en/developers/dubai/', destination: '/en/developers/dubai-misr/', permanent: true },
      { source: '/ar/projects/mivida1/', destination: '/ar/projects/mivida/', permanent: true },
      { source: '/en/projects/lucille-residence/', destination: '/en/projects/lusail-residence/', permanent: true },
      { source: '/en/developers/location/', destination: '/en/developers/locations/', permanent: true },
      { source: '/ar/projects/chapters/', destination: '/ar/projects/chapters-residence/', permanent: true },
      { source: '/en/developers/lazora/', destination: '/en/developers/lazura/', permanent: true },
      { source: '/ar/projects/hyde-park/', destination: '/ar/developers/hyde-park-real-estate-developer/', permanent: true },
      { source: '/ar/projects/royals-ras-el-ekma/', destination: '/ar/projects/royals-ras-el-hekma/', permanent: true },
      { source: '/en/projects/hava-residence-new-capital/', destination: '/en/projects/hava-residence/', permanent: true },
      { source: '/ar/developer/mazaya-developments/', destination: '/ar/developers/mazaya/', permanent: true },
      { source: '/ar/projects/lucille-residence/', destination: '/ar/projects/lusail-residence/', permanent: true },

      // 🔁 Slugs قديمة (GSC 404) ← أقرب مشروع حالي. أي رابط آخر محذوف يفضل 404 عمداً.
      // ملاحظة: redirects في Next غير حساسة لحالة الأحرف، فلا نضيف قاعدة تغيّر الحالة فقط
      // (مثل hyde-park-new-cairo ← hyde-park-New-Cairo) لأنها تصنع loop.
      ...[
        ['projects/upove', 'projects/upove-community'],
        ['projects/zed-east-new-cairo', 'projects/zed-east'],
        ['projects/riverdistrict', 'projects/river-district'],
        ['projects/modon-golf', 'projects/modon-golf-town'],
        ['projects/sage-lakes-', 'projects/sage-lakes-residence'],
        ['projects/n-line-', 'projects/n-line-suites'],
        ['projects/oro', 'projects/oro-New-Capital'],
        ['developers/khuta', 'developers/khota'],
        ['locations/undefined', 'locations'],
      ].map(([from, to]) => ({
        source: `/:lang(ar|en)/${from}/`,
        destination: `/:lang/${to}/`,
        permanent: true,
      })),

      // 🔁 مشاريع اتغيّر الـ slug بتاعها في Sanity (اتطوّل أو اتصحّح). قواعد ثابتة بالمسار الكامل، ar و en.
      // الأهداف كلها 200. الخريطة: seo-agent/sites/platform.redirects-pr15.json
      { source: '/en/projects/the-waterway/', destination: '/en/projects/the-waterway-west/', permanent: true },
      { source: '/ar/projects/the-waterway/', destination: '/ar/projects/the-waterway-west/', permanent: true },
      { source: '/en/projects/lagoons/', destination: '/en/projects/Modon-lagoons/', permanent: true },
      { source: '/ar/projects/lagoons/', destination: '/ar/projects/Modon-lagoons/', permanent: true },
      { source: '/en/projects/white-residence/', destination: '/en/projects/white-residence-New-Cairo/', permanent: true },
      { source: '/ar/projects/white-residence/', destination: '/ar/projects/white-residence-New-Cairo/', permanent: true },
      { source: '/en/projects/riwaq-residence/', destination: '/en/projects/rewaq-residence/', permanent: true },
      { source: '/ar/projects/riwaq-residence/', destination: '/ar/projects/rewaq-residence/', permanent: true },

      // slug بمسافة في آخره (مثل /projects/azha%20/) ← نفس الـ slug بعد التنضيف
      { source: '/:lang(ar|en)/projects/:slug([^/]+)%20/', destination: '/:lang/projects/:slug/', permanent: true },
      // /projects/{slug}/-/ ← /projects/{slug}/
      { source: '/:lang(ar|en)/projects/:slug([^/]+)/-/', destination: '/:lang/projects/:slug/', permanent: true },
    ];
  },
};

export default nextConfig;