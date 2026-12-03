'use client'

import { useEffect } from 'react'
import { handleContactClick } from '@/lib/contact-clicks'
import { rememberLandingSource } from '@/lib/lead-source'

// Sends GA4 phone_click / whatsapp_click for every tel: and wa.me link on the
// site through one document-level listener, so individual links need no
// tracking code. Capture phase, so a component that stops propagation can't
// hide the tap.
export function ClickTracker() {
  useEffect(() => {
    const onClick = (event: MouseEvent) => handleContactClick(event, window.location.pathname)
    document.addEventListener('click', onClick, { capture: true })
    return () => document.removeEventListener('click', onClick, { capture: true })
  }, [])
  return null
}

// Remembers how this visitor arrived (ad click, Facebook, Google) the moment
// they land, on whichever page that is, so a booking made later in the visit
// or within 30 days can record it. Mounted in the site layout, so it runs once
// per full page load; in-site navigation doesn't re-run it.
export function LandingSourceTracker() {
  useEffect(() => {
    try {
      rememberLandingSource(window.localStorage, {
        url: window.location.href,
        referrer: document.referrer,
      })
    } catch {
      // localStorage unavailable (private mode, blocked): bookings record `other`.
    }
  }, [])
  return null
}
