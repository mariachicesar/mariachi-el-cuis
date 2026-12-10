'use client'

import { useEffect } from 'react'
import {
  claimConversionOnce,
  consumePendingConversion,
  hasStripeCheckoutSession,
  trackConversion,
} from '@/lib/gtm'

// Fires conversion tracking once when a success page mounts (booking
// confirmed, contact sent, quote sent). Tying it to a page view means it
// doesn't depend on transient form state. See trackConversion for what is sent.
// Reloads and Back navigation don't fire it again (see claimConversionOnce).
// - `metaLead` fires Meta `Lead` directly. Use it only on pages whose GTM event
//   doesn't already trigger the container's Lead tag, to avoid double counting.
// - `requireStripeSession` fires only when the URL has a Stripe Checkout
//   `session_id`, so bots opening the bare success URL don't count.
// - `requireSubmit` fires only when the form in this tab just marked the
//   conversion pending (markConversionPending), for the same reason.
export function TrackEvent({
  event,
  leadSource,
  metaLead = false,
  requireStripeSession = false,
  requireSubmit = false,
}: {
  event: string
  leadSource: string
  metaLead?: boolean
  requireStripeSession?: boolean
  requireSubmit?: boolean
}) {
  useEffect(() => {
    const search = window.location.search
    if (requireStripeSession && !hasStripeCheckoutSession(search)) return
    if (requireSubmit && !consumePendingConversion(event)) return
    if (!claimConversionOnce(event, search)) return
    return trackConversion({ event, leadSource, metaLead })
  }, [event, leadSource, metaLead, requireStripeSession, requireSubmit])
  return null
}
