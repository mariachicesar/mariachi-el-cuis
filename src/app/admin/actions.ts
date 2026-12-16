'use server'

import { render, toPlainText } from '@react-email/render'
import { Resend } from 'resend'
import { z } from 'zod'
import { laWallTimeToUtc } from '@/lib/quote/timezone'
import { createHoldEvent } from '@/lib/calendar/google'
import { createDepositCheckoutSession } from '@/lib/payments/stripe'
import { CONTRACT_VERSION, type ContractBooking } from '@/lib/contract/terms'
import { buildAgreementPdf } from '@/lib/contract/pdf'
import { BookingConfirmedEmail } from '@/emails/booking-confirmed'
import { PaymentLinkEmail } from '@/emails/payment-link'
import { siteConfig } from '@/lib/config/site'
import { env, features } from '@/lib/env'
import { LEAD_SOURCES, withLeadSourceLine } from '@/lib/lead-source'
import { hourlyBookingTotal, isHalfHourDuration, PRICING } from '@/lib/data/pricing'

// Unset form fields arrive as null/'' — treat both as missing rather than letting z.coerce turn them into 0.
const optionalMoney = z.preprocess(
  (v) => (v === null || v === '' ? undefined : v),
  z.coerce.number().min(0).optional(),
)

const inputSchema = z
  .object({
    name: z.string().trim().min(2).max(100),
    email: z.email(),
    phone: z.string().trim().min(7).max(20),
    address: z.string().trim().min(5).max(200),
    eventDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
    startTime: z.string().regex(/^\d{2}:\d{2}$/),
    // Whole or half hours (1, 1.5, 2, 2.5…). Half hours carry a surcharge on hourly bookings.
    durationHours: z.coerce
      .number()
      .min(1)
      .max(12)
      .refine((h) => Number.isInteger(h * 2), 'Use whole or half hours (e.g. 1.5)'),
    packageType: z.enum(['seven_songs', 'hourly']),
    // Hourly: optional; the owner may type over the calculated price. Required otherwise (refine below).
    total: optionalMoney,
    hourlyRate: optionalMoney,
    deposit: z.coerce.number().min(0),
    balanceDue: z.coerce.number().min(0),
    signatureName: z.string().trim().min(2).max(100),
    locale: z.enum(['es', 'en']),
    // How the customer found us. Owner-only: it goes to the calendar event (and
    // Stripe metadata), never into the agreement or the customer's emails.
    leadSource: z.enum(LEAD_SOURCES),
  })
  .refine((d) => d.packageType !== 'hourly' || d.hourlyRate !== undefined, {
    path: ['hourlyRate'],
    message: 'Price per hour is required for hourly bookings',
  })
  .refine((d) => d.packageType === 'hourly' || d.total !== undefined, {
    path: ['total'],
    message: 'Total price is required',
  })
  // Hourly bookings: the form pre-fills rate × hours (+10% for half hours) and
  // the owner may change it. Keep their total; use the calculated one only when
  // the field is empty.
  .transform((d) => {
    const calculatedTotal =
      d.packageType === 'hourly' && d.hourlyRate !== undefined
        ? hourlyBookingTotal(d.hourlyRate, d.durationHours)
        : undefined
    return { ...d, calculatedTotal, total: d.total ?? calculatedTotal ?? 0 }
  })

function priceLines(d: z.output<typeof inputSchema>): string {
  if (d.calculatedTotal === undefined) return `Total: $${d.total}`
  const lines = [`Price per hour: $${d.hourlyRate}`]
  // Owner-only (calendar): how the total relates to rate × hours.
  if (d.total !== d.calculatedTotal) {
    lines.push(`Total set by owner (calculated: $${d.calculatedTotal})`)
  } else if (isHalfHourDuration(d.durationHours)) {
    lines.push(`Half-hour rate: +${Math.round(PRICING.halfHourSurcharge * 100)}%`)
  }
  lines.push(`Total: $${d.total}`)
  return lines.join('\n')
}

export type AdminActionState = {
  ok: boolean
  message?: string
  error?: 'validation' | 'not_configured' | 'send_failed'
  fieldErrors?: Partial<Record<keyof z.input<typeof inputSchema>, string[]>>
}

function parse(formData: FormData) {
  return inputSchema.safeParse({
    name: formData.get('name'),
    email: formData.get('email'),
    phone: formData.get('phone'),
    address: formData.get('address'),
    eventDate: formData.get('eventDate'),
    startTime: formData.get('startTime'),
    durationHours: formData.get('durationHours'),
    packageType: formData.get('packageType'),
    total: formData.get('total'),
    hourlyRate: formData.get('hourlyRate'),
    deposit: formData.get('deposit'),
    balanceDue: formData.get('balanceDue'),
    signatureName: formData.get('signatureName'),
    locale: formData.get('locale'),
    leadSource: formData.get('leadSource'),
  })
}

/** Booking already agreed and deposit already collected by phone — confirm the
 * calendar event directly and email the signed agreement. */
export async function sendAgreementAction(
  _prev: AdminActionState,
  formData: FormData,
): Promise<AdminActionState> {
  const parsed = parse(formData)
  if (!parsed.success) {
    return { ok: false, error: 'validation', fieldErrors: z.flattenError(parsed.error).fieldErrors }
  }
  if (!features.email) return { ok: false, error: 'not_configured' }
  const d = parsed.data

  let calendarEventId = ''
  if (features.calendar) {
    const startUtc = laWallTimeToUtc(d.eventDate, d.startTime)
    const endUtc = new Date(startUtc.getTime() + d.durationHours * 60 * 60 * 1000)
    calendarEventId = await createHoldEvent({
      summary: `Booking confirmed — ${d.name}`,
      description: withLeadSourceLine(
        `Package: ${d.packageType}\nHours: ${d.durationHours}\n${priceLines(d)}\nAddress: ${d.address}\nPhone: ${d.phone}\nDeposit paid: $${d.deposit}\nBalance due: $${d.balanceDue}\nBooked by phone, signed by ${d.signatureName}`,
        d.leadSource,
      ),
      location: d.address,
      startUtc,
      endUtc,
    })
  }

  const signedAt = new Date().toISOString()
  const booking: ContractBooking = {
    name: d.name,
    email: d.email,
    phone: d.phone,
    eventDate: d.eventDate,
    startTime: d.startTime,
    enforcedHours: d.durationHours,
    packageType: d.packageType,
    address: d.address,
    total: d.total,
    deposit: d.deposit,
    balanceDue: d.balanceDue,
    locale: d.locale,
    signatureName: d.signatureName,
    signedAt,
  }

  let attachments: { filename: string; content: string }[] | undefined
  try {
    const pdf = await buildAgreementPdf(booking, signedAt)
    attachments = [{ filename: 'performance-agreement.pdf', content: pdf.toString('base64') }]
  } catch (error) {
    console.error('Failed to generate performance agreement PDF', error)
  }

  const metadata: Record<string, string> = {
    eventDate: d.eventDate,
    startTime: d.startTime,
    enforcedHours: String(d.durationHours),
    packageType: d.packageType,
    address: d.address,
    name: d.name,
    deposit: String(d.deposit),
    balanceDue: String(d.balanceDue),
    signatureName: d.signatureName,
  }

  const resend = new Resend(env.RESEND_API_KEY)
  const html = await render(BookingConfirmedEmail({ locale: d.locale, metadata }))
  const result = await resend.emails.send({
    from: siteConfig.emailFrom,
    to: d.email,
    replyTo: siteConfig.email,
    subject:
      d.locale === 'es' ? 'Reserva confirmada — Mariachi El Cuis' : 'Booking confirmed — Mariachi El Cuis',
    html,
    text: toPlainText(html),
    ...(attachments ? { attachments } : {}),
  })
  if (result.error) {
    console.error('Agreement email failed', result.error)
    return { ok: false, error: 'send_failed' }
  }

  return {
    ok: true,
    message: calendarEventId
      ? `Agreement sent to ${d.email}. Calendar event confirmed.`
      : `Agreement sent to ${d.email}.`,
  }
}

/** Booking agreed by phone but the deposit is still owed — hold the slot and
 * email the customer a Stripe Checkout link to pay it themselves. */
export async function sendPaymentLinkAction(
  _prev: AdminActionState,
  formData: FormData,
): Promise<AdminActionState> {
  const parsed = parse(formData)
  if (!parsed.success) {
    return { ok: false, error: 'validation', fieldErrors: z.flattenError(parsed.error).fieldErrors }
  }
  if (!features.email || !features.stripe) return { ok: false, error: 'not_configured' }
  const d = parsed.data

  let calendarEventId = ''
  if (features.calendar) {
    const startUtc = laWallTimeToUtc(d.eventDate, d.startTime)
    const endUtc = new Date(startUtc.getTime() + d.durationHours * 60 * 60 * 1000)
    calendarEventId = await createHoldEvent({
      summary: `HOLD — awaiting deposit — ${d.name}`,
      description: withLeadSourceLine(
        `Package: ${d.packageType}\nHours: ${d.durationHours}\n${priceLines(d)}\nDeposit due: $${d.deposit}\nAddress: ${d.address}\nPhone: ${d.phone}\nBooked by phone`,
        d.leadSource,
      ),
      location: d.address,
      startUtc,
      endUtc,
    })
  }

  const localePrefix = d.locale === 'en' ? '/en' : ''
  const { url } = await createDepositCheckoutSession({
    depositUsd: d.deposit,
    customerEmail: d.email,
    successUrl: `${env.NEXT_PUBLIC_SITE_URL}${localePrefix}/book/success?session_id={CHECKOUT_SESSION_ID}`,
    cancelUrl: `${env.NEXT_PUBLIC_SITE_URL}${localePrefix}/book`,
    // Emailed links sit in an inbox until the customer gets to them.
    expiresInMinutes: 8 * 60,
    metadata: {
      calendarEventId,
      eventDate: d.eventDate,
      startTime: d.startTime,
      enforcedHours: String(d.durationHours),
      packageType: d.packageType,
      address: d.address,
      name: d.name,
      email: d.email,
      phone: d.phone,
      total: String(d.total),
      deposit: String(d.deposit),
      balanceDue: String(d.balanceDue),
      contractVersion: CONTRACT_VERSION,
      signatureName: d.signatureName,
      signedAt: new Date().toISOString(),
      locale: d.locale,
      // Carried to the Stripe webhook, which writes it into the confirmed event.
      leadSource: d.leadSource,
    },
  })

  const resend = new Resend(env.RESEND_API_KEY)
  const html = await render(
    PaymentLinkEmail({
      locale: d.locale,
      checkoutUrl: url,
      eventDate: d.eventDate,
      startTime: d.startTime,
      address: d.address,
      deposit: d.deposit,
      balanceDue: d.balanceDue,
    }),
  )
  const result = await resend.emails.send({
    from: siteConfig.emailFrom,
    to: d.email,
    replyTo: siteConfig.email,
    subject: d.locale === 'es' ? 'Confirma tu reserva — Mariachi El Cuis' : 'Confirm your booking — Mariachi El Cuis',
    html,
    text: toPlainText(html),
  })
  if (result.error) {
    console.error('Payment link email failed', result.error)
    return { ok: false, error: 'send_failed' }
  }

  return { ok: true, message: `Payment link sent to ${d.email}: ${url}` }
}
