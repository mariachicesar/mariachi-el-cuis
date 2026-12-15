'use server'

import { render, toPlainText } from '@react-email/render'
import { Resend } from 'resend'
import { z } from 'zod'
import { EstimateEmail } from '@/emails/estimate'
import { LeadNotificationEmail } from '@/emails/lead-notification'
import { getQuote } from '@/lib/quote'
import { GeocodeConfigurationError, geocodeAddress } from '@/lib/geo/geocode'
import { haversineMiles } from '@/lib/geo/distance'
import { siteConfig } from '@/lib/config/site'
import { env, features } from '@/lib/env'

const inputSchema = z.object({
  eventDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  startTime: z.string().regex(/^\d{2}:\d{2}$/),
  durationHours: z.coerce.number().min(1).max(12),
  packageType: z.enum(['seven_songs', 'hourly']),
  address: z.string().trim().min(5).max(200),
  email: z.email(),
  locale: z.enum(['es', 'en']),
  name: z.string().trim().max(200).optional(),
  phone: z.string().trim().max(50).optional(),
})

export type SendEstimateState = {
  ok: boolean
  error?: 'validation' | 'not_configured' | 'address_not_found' | 'send_failed'
}

export async function sendEstimateEmailAction(
  _prev: SendEstimateState,
  formData: FormData,
): Promise<SendEstimateState> {
  const parsed = inputSchema.safeParse({
    eventDate: formData.get('eventDate'),
    startTime: formData.get('startTime'),
    durationHours: formData.get('durationHours'),
    packageType: formData.get('packageType'),
    address: formData.get('address'),
    email: formData.get('email'),
    locale: formData.get('locale'),
    name: formData.get('name') || undefined,
    phone: formData.get('phone') || undefined,
  })
  if (!parsed.success) return { ok: false, error: 'validation' }
  if (!features.email || !features.maps) return { ok: false, error: 'not_configured' }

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

  const html = await render(EstimateEmail({ locale: parsed.data.locale, quote, address: parsed.data.address }))
  const resend = new Resend(env.RESEND_API_KEY)
  try {
    await resend.emails.send({
      from: siteConfig.emailFrom,
      to: parsed.data.email,
      replyTo: siteConfig.email,
      subject:
        parsed.data.locale === 'es'
          ? 'Tu cotización de Mariachi El Cuis'
          : 'Your Mariachi El Cuis estimate',
      html,
      text: toPlainText(html),
    })
  } catch {
    return { ok: false, error: 'send_failed' }
  }

  // Lead notification to the business inbox — best-effort. The customer
  // already has their estimate at this point, so a failure here must not
  // turn a successful send into an error response.
  try {
    const leadHtml = await render(
      LeadNotificationEmail({
        name: parsed.data.name ?? '',
        email: parsed.data.email,
        phone: parsed.data.phone ?? '',
        eventDate: parsed.data.eventDate,
        startTime: parsed.data.startTime,
        address: parsed.data.address,
      }),
    )
    await resend.emails.send({
      from: siteConfig.emailFrom,
      to: env.CONTACT_TO_EMAIL!,
      replyTo: parsed.data.email,
      subject: `New quote request — ${parsed.data.name || parsed.data.email}`,
      html: leadHtml,
      text: toPlainText(leadHtml),
    })
  } catch (error) {
    console.error('Failed to send lead notification email', error)
  }

  return { ok: true }
}
