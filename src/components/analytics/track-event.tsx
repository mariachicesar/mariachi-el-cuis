'use client'

import { useEffect } from 'react'
import { claimConversionOnce, hasStripeCheckoutSession, trackConversion } from '@/lib/gtm'

// Fires conversion tracking once when a success page mounts (booking
// confirmed, contact sent, quote sent). Tying it to a page view means it
// doesn't depend on transient form state. See trackConversion for what is sent.
// Reloads and Back navigation don't fire it again (see claimConversionOnce).
// - `metaLead` fires Meta `Lead` directly. Use it only on pages whose GTM event
//   doesn't already trigger the container's Lead tag, to avoid double counting.
// - `requireStripeSession` fires only when the URL has a Stripe Checkout
//   `session_id`, so bots opening the bare success URL don't count.
export function TrackEvent({
  event,
  leadSource,
  metaLead = false,
  requireStripeSession = false,
}: {
  event: string
  leadSource: string
  metaLead?: boolean
  requireStripeSession?: boolean
}) {
  useEffect(() => {
    const search = window.location.search
    if (requireStripeSession && !hasStripeCheckoutSession(search)) return
    if (!claimConversionOnce(event, search)) return
    return trackConversion({ event, leadSource, metaLead })
  }, [event, leadSource, metaLead, requireStripeSession])
  return null
}
