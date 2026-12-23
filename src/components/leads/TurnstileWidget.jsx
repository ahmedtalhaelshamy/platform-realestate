// src/components/leads/TurnstileWidget.jsx
'use client'
// Cloudflare's check that the visitor isn't a bot. Its script only loads on this step of the form.
import { useEffect, useRef } from 'react'

const SCRIPT_URL = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit'

let scriptLoading = null
function loadScript() {
  scriptLoading ??= new Promise((resolve, reject) => {
    const script = document.createElement('script')
    script.src = SCRIPT_URL
    script.async = true
    script.onload = resolve
    script.onerror = reject
    document.head.append(script)
  })
  return scriptLoading
}

/** Changing resetKey asks for a fresh token, because each token works only once. */
export default function TurnstileWidget({ siteKey, lang, onToken, resetKey = 0 }) {
  const containerRef = useRef(null)
  const onTokenRef = useRef(onToken)

  useEffect(() => {
    onTokenRef.current = onToken
  }, [onToken])

  useEffect(() => {
    let widgetId
    let isGone = false
    loadScript()
      .then(() => {
        if (isGone || !containerRef.current) return
        widgetId = window.turnstile.render(containerRef.current, {
          sitekey: siteKey,
          language: lang,
          theme: 'light',
          size: 'flexible',
          callback: (token) => onTokenRef.current(token),
          'expired-callback': () => onTokenRef.current(null),
          'error-callback': () => onTokenRef.current(null),
        })
      })
      .catch(() => onTokenRef.current(null))
    return () => {
      isGone = true
      if (widgetId !== undefined) window.turnstile?.remove(widgetId)
    }
  }, [siteKey, lang, resetKey])

  return <div ref={containerRef} data-turnstile className="min-h-[65px]" />
}
