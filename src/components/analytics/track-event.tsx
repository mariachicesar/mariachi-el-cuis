'use client'

import { useEffect } from 'react'
import { claimConversionOnce, trackConversion } from '@/lib/gtm'

// Fires conversion tracking once when a success page mounts (booking
// confirmed, contact sent, quote sent). Tying it to a page view means it
// doesn't depend on transient form state. See trackConversion for what is sent.
// Reloads and Back navigation don't fire it again (see claimConversionOnce).
// - `metaLead` fires Meta `Lead` directly. Use it only on pages whose GTM event
//   doesn't already trigger the container's Lead tag, to avoid double counting.
export function TrackEvent({
  event,
  leadSource,
  metaLead = false,
}: {
  event: string
  leadSource: string
  metaLead?: boolean
}) {
  useEffect(() => {
    if (!claimConversionOnce(event, window.location.search)) return
    return trackConversion({ event, leadSource, metaLead })
  }, [event, leadSource, metaLead])
  return null
}
