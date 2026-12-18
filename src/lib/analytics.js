// GA4 helper — uses the gtag loader already installed in app/(website)/[lang]/layout.js
// (measurement ID G-HPS1P5D224). Does NOT load GA itself.
//
// Privacy: never pass personal data (name, phone, email, message text) in params.

const PAGE_TYPES = {
  projects: 'project',
  developers: 'developer',
  districts: 'district',
  locations: 'location',
  blog: 'blog',
  contact: 'contact',
  'about-us': 'about',
  compare: 'compare',
  privacy: 'privacy',
  terms: 'terms',
  sitemap: 'sitemap',
};

/** page_type / page_path / language derived from the current URL (browser only). */
export function getPageContext() {
  if (typeof window === 'undefined') return {};
  const path = window.location.pathname;
  const [lang, section, slug] = path.split('/').filter(Boolean);
  let page_type = 'other';
  if (!section) page_type = 'home';
  else if (PAGE_TYPES[section]) page_type = slug ? PAGE_TYPES[section] : `${PAGE_TYPES[section]}_list`;
  return { page_type, page_path: path, language: lang, page_slug: slug };
}

/**
 * Safe GA4 event sender.
 * - no-op on the server
 * - uses window.gtag when ready; otherwise queues on window.dataLayer (gtag pattern),
 *   so clicks before the lazy-loaded gtag.js finishes are still delivered
 * - transport_type 'beacon' so navigation (tel:, wa.me) never cancels the hit
 * - undefined/empty params are dropped
 */
export function trackEvent(name, params = {}) {
  if (typeof window === 'undefined' || !name) return;
  try {
    const clean = { transport_type: 'beacon' };
    for (const [k, v] of Object.entries(params)) {
      if (v !== undefined && v !== null && v !== '') clean[k] = v;
    }
    if (typeof window.gtag === 'function') {
      window.gtag('event', name, clean);
    } else {
      window.dataLayer = window.dataLayer || [];
      // gtag.js only understands `arguments` objects, not arrays
      (function () { window.dataLayer.push(arguments); })('event', name, clean);
    }
  } catch (_) {
    /* analytics must never break the page */
  }
}
