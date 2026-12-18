'use client';

import { useEffect } from 'react';
import { trackEvent, getPageContext } from '@/lib/analytics';

/**
 * Tracks WhatsApp / phone / email / brochure clicks with ONE passive document listener.
 * Never calls preventDefault, so links open exactly as before.
 *
 * Context comes from optional data attributes on the clicked link or an ancestor:
 *   data-ga-location, data-ga-project, data-ga-developer
 */
export default function ConversionTracker() {
  useEffect(() => {
    const onClick = (e) => {
      const a = e.target instanceof Element ? e.target.closest('a[href]') : null;
      if (!a) return;
      const href = a.getAttribute('href') || '';

      let name = null;
      if (/^https?:\/\/(wa\.me|api\.whatsapp\.com)\//i.test(href)) name = 'whatsapp_click';
      else if (href.startsWith('tel:')) name = 'phone_click';
      else if (href.startsWith('mailto:')) name = 'email_click';
      else if (/\.pdf($|\?)/i.test(href) || a.hasAttribute('data-ga-brochure')) name = 'brochure_download';
      if (!name) return;

      const ctx = getPageContext();
      const attr = (n) => a.closest(`[${n}]`)?.getAttribute(n) || undefined;
      trackEvent(name, {
        form_location: attr('data-ga-location') || `${ctx.page_type}_page`,
        project_name: attr('data-ga-project'),
        developer: attr('data-ga-developer') || (ctx.page_type === 'developer' ? ctx.page_slug : undefined),
        page_type: ctx.page_type,
        page_path: ctx.page_path,
        language: ctx.language,
      });
    };
    // capture + passive: runs before navigation, can't block it
    document.addEventListener('click', onClick, { capture: true, passive: true });
    return () => document.removeEventListener('click', onClick, { capture: true });
  }, []);
  return null;
}
