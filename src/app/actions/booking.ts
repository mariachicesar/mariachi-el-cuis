'use server'

import { redirect } from 'next/navigation'
import { z } from 'zod'
import { getQuote } from '@/lib/quote'
import { laWallTimeToUtc } from '@/lib/quote/timezone'
import { GeocodeConfigurationError, geocodeAddress } from '@/lib/geo/geocode'
import { haversineMiles } from '@/lib/geo/distance'
import { createHoldEvent } from '@/lib/calendar/google'
import { checkSlot } from '@/lib/scheduling/check-slot'
import { createDepositCheckoutSession } from '@/lib/payments/stripe'
import { CONTRACT_VERSION } from '@/lib/contract/terms'
import { siteConfig } from '@/lib/config/site'
import { env, features } from '@/lib/env'
import { AUTO_LEAD_SOURCES, withLeadSourceLine } from '@/lib/lead-source'

const inputSchema = z.object({
  eventDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  startTime: z.string().regex(/^\d{2}:\d{2}$/),
  durationHours: z.coerce.number().min(1).max(12),
  packageType: z.enum(['seven_songs', 'hourly']),
  address: z.string().trim().min(5).max(200),
  email: z.email(),
  phone: z.string().trim().min(7).max(20),
  name: z.string().trim().min(2).max(100),
  agreed: z.literal('on'),
  signatureName: z.string().trim().min(2).max(100),
  locale: z.enum(['es', 'en']),
  // Set by the wizard from the visitor's landing (ad click, Facebook, Google).
  // It comes from the browser, so only the automatic values are accepted and
  // anything else, including a missing field, is recorded as `other`.
  leadSource: z.enum(AUTO_LEAD_SOURCES).catch('other'),
})

export type StartCheckoutState = {
  ok: boolean
  error?:
    | 'validation'
    | 'not_configured'
    | 'address_not_found'
    | 'contact_required'
    | 'call_required'
    | 'slot_unavailable'
  fieldErrors?: Partial<Record<keyof z.input<typeof inputSchema>, string[]>>
}

export async function startCheckoutAction(
  _prev: StartCheckoutState,
  formData: FormData,
): Promise<StartCheckoutState> {
  const parsed = inputSchema.safeParse({
    eventDate: formData.get('eventDate'),
    startTime: formData.get('startTime'),
    durationHours: formData.get('durationHours'),
    packageType: formData.get('packageType'),
    address: formData.get('address'),
    email: formData.get('email'),
    phone: formData.get('phone') ?? '',
    name: formData.get('name'),
    agreed: formData.get('agreed'),
    signatureName: formData.get('signatureName'),
    locale: formData.get('locale'),
    leadSource: formData.get('leadSource'),
  })
  if (!parsed.success) {
    return { ok: false, error: 'validation', fieldErrors: z.flattenError(parsed.error).fieldErrors }
  }
  if (!features.stripe) return { ok: false, error: 'not_configured' }
  if (!features.maps) return { ok: false, error: 'not_configured' }

  let geocoded
  try {
    geocoded = await geocodeAddress(parsed.data.address)
  } catch (error) {
    if (error instanceof GeocodeConfigurationError) return { ok: false, error: 'not_configured' }
    throw error
  }
  if (!geocoded) return { ok: false, error: 'address_not_found' }

  const distanceMi = haversineMiles(
    { lat: siteConfig.baseLat, lng: siteConfig.baseLng },
    { lat: geocoded.lat, lng: geocoded.lng },
  )

  const quote = getQuote({
    eventDate: parsed.data.eventDate,
    startTime: parsed.data.startTime,
    durationHours: parsed.data.durationHours,
    packageType: parsed.data.packageType,
    distanceMi,
    county: geocoded.county,
    state: geocoded.state,
    now: new Date(),
  })

  if (quote.status !== 'ok') return { ok: false, error: quote.status }

  let calendarEventId = ''
  if (features.calendar) {
    const { available } = await checkSlot(parsed.data.eventDate, parsed.data.startTime, quote.enforcedHours)
    if (!available) return { ok: false, error: 'slot_unavailable' }

    const eventStartUtc = laWallTimeToUtc(parsed.data.eventDate, parsed.data.startTime)
    const eventEndUtc = new Date(eventStartUtc.getTime() + quote.enforcedHours * 60 * 60 * 1000)

    calendarEventId = await createHoldEvent({
      summary: `HOLD — awaiting deposit — ${parsed.data.name}`,
      description: withLeadSourceLine(
        `Package: ${parsed.data.packageType}\nHours: ${quote.enforcedHours}\nAddress: ${parsed.data.address}\nPhone: ${parsed.data.phone}`,
        parsed.data.leadSource,
      ),
      location: parsed.data.address,
      startUtc: eventStartUtc,
      endUtc: eventEndUtc,
    })
  }

  const localePrefix = parsed.data.locale === 'en' ? '/en' : ''
  const { url } = await createDepositCheckoutSession({
    depositUsd: quote.deposit,
    customerEmail: parsed.data.email,
    successUrl: `${env.NEXT_PUBLIC_SITE_URL}${localePrefix}/book/success?session_id={CHECKOUT_SESSION_ID}`,
    cancelUrl: `${env.NEXT_PUBLIC_SITE_URL}${localePrefix}/book`,
    metadata: {
      calendarEventId,
      eventDate: parsed.data.eventDate,
      startTime: parsed.data.startTime,
      enforcedHours: String(quote.enforcedHours),
      packageType: parsed.data.packageType,
      address: parsed.data.address,
      name: parsed.data.name,
      email: parsed.data.email,
      phone: parsed.data.phone,
      total: String(quote.total),
      deposit: String(quote.deposit),
      balanceDue: String(quote.balanceDue),
      contractVersion: CONTRACT_VERSION,
      signatureName: parsed.data.signatureName,
      signedAt: new Date().toISOString(),
      locale: parsed.data.locale,
      // Carried to the Stripe webhook, which writes it into the confirmed event.
      leadSource: parsed.data.leadSource,
    },
  })

  redirect(url)
}
