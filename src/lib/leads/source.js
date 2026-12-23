// src/lib/leads/source.js
'use client'
// Where this visit came from: the UTM tags, ad click ids (only whether one was there), the referring site and
// the first page. Taken once, on the first page of the visit, and kept in sessionStorage (no cookie), so a
// visitor who lands from an ad on the home page and registers on a project later still carries it.
const STORAGE_KEY = 'platform:leadSource'
const UTM = { utmSource: 'utm_source', utmMedium: 'utm_medium', utmCampaign: 'utm_campaign', utmContent: 'utm_content', utmTerm: 'utm_term' }

export function captureLeadSource() {
  try {
    if (window.sessionStorage.getItem(STORAGE_KEY)) return
    const { searchParams, pathname, host } = new URL(window.location.href)
    let referrer = ''
    if (document.referrer) {
      const from = new URL(document.referrer)
      // Only another site counts, without its query string
      if (from.host !== host) referrer = `${from.host}${from.pathname === '/' ? '' : from.pathname}`
    }
    const source = {
      ...Object.fromEntries(Object.entries(UTM).map(([key, param]) => [key, searchParams.get(param) ?? ''])),
      hasGclid: searchParams.has('gclid'),
      hasFbclid: searchParams.has('fbclid'),
      referrer,
      landingPage: pathname,
    }
    window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(source))
  } catch {
    // Storage blocked: the lead just arrives without a source
  }
}

/** @returns {object | null} */
export function readLeadSource() {
  try {
    return JSON.parse(window.sessionStorage.getItem(STORAGE_KEY) ?? 'null')
  } catch {
    return null
  }
}
