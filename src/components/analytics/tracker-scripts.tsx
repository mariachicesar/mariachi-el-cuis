'use client'

import { useEffect, useSyncExternalStore } from 'react'
import Script from 'next/script'
import { GoogleTagManager } from '@next/third-parties/google'
import { isAnalyticsHost } from '@/lib/analytics-host'
import { GA4_MEASUREMENT_ID } from '@/lib/gtm'

// Pages are prerendered, so the host is only known in the browser. The server
// snapshot is false, so nothing loads until the client confirms the live host.
const subscribeNever = () => () => {}
const onServer = () => false
const onLiveHost = () => isAnalyticsHost(window.location.hostname)

// Loads gtag.js (GA4), GTM (which loads the Meta Pixel) and Clarity on the
// live site only. Elsewhere gtag() calls just queue on window.dataLayer, which
// nothing reads.
export function TrackerScripts({ gtmId, clarityProjectId }: { gtmId: string; clarityProjectId?: string }) {
  const live = useSyncExternalStore(subscribeNever, onLiveHost, onServer)

  useEffect(() => {
    if (!live || !clarityProjectId) return
    // Dynamic import keeps the browser-only clarity-js bundle out of SSR.
    void import('@microsoft/clarity').then(({ default: Clarity }) => {
      Clarity.init(clarityProjectId)
    })
  }, [live, clarityProjectId])

  if (!live) return null
  return (
    <>
      <Script src={`https://www.googletagmanager.com/gtag/js?id=${GA4_MEASUREMENT_ID}`} strategy="afterInteractive" />
      <GoogleTagManager gtmId={gtmId} />
    </>
  )
}
