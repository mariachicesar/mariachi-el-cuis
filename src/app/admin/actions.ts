'use server'

import { render, toPlainText } from '@react-email/render'
import { Resend } from 'resend'
import { z } from 'zod'
import { parseBookingForm, toContractBooking, type BookingInput, type BookingInputField } from './booking-input'
import { laWallTimeToUtc } from '@/lib/quote/timezone'
import { createHoldEvent } from '@/lib/calendar/google'
import { createDepositCheckoutSession } from '@/lib/payments/stripe'
import { CONTRACT_VERSION } from '@/lib/contract/terms'
import { buildAgreementPdf } from '@/lib/contract/pdf'
import { BookingConfirmedEmail } from '@/emails/booking-confirmed'
import { OwnerNotificationEmail } from '@/emails/owner-notification'
import { PaymentLinkEmail } from '@/emails/payment-link'
import { siteConfig } from '@/lib/config/site'
import { env, features } from '@/lib/env'
import { withLeadSourceLine } from '@/lib/lead-source'
import { isHalfHourDuration, PRICING } from '@/lib/data/pricing'

function priceLines(d: BookingInput): string {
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
  error?: 'validation' | 'not_configured' | 'send_failed' | 'pdf_failed'
  fieldErrors?: Partial<Record<BookingInputField, string[]>>
}

/** Booking already agreed and deposit already collected by phone — confirm the
 * calendar event directly and email the signed agreement to the customer, with
 * a copy to the owner (to text to customers who can't find the email). */
export async function sendAgreementAction(
  _prev: AdminActionState,
  formData: FormData,
): Promise<AdminActionState> {
  const parsed = parseBookingForm(formData)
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
  const booking = toContractBooking(d, signedAt)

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
    // The email says "your agreement is attached" when this is set.
    ...(attachments ? { signatureName: d.signatureName } : {}),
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
  if (result.error) console.error('Agreement email failed', result.error)

  const calendarNote = calendarEventId ? ' Calendar event confirmed.' : ''

  if (!attachments) {
    return {
      ok: false,
      error: 'pdf_failed',
      message: `The contract PDF could not be created, so no contract was sent to ${d.email}.${calendarNote}`,
    }
  }

  // Sent even when the customer's email was refused: that is when the owner
  // needs the contract most.
  const ownerHtml = await render(
    OwnerNotificationEmail({
      metadata: {
        ...metadata,
        email: d.email,
        phone: d.phone,
        leadSource: d.leadSource,
        contractVersion: CONTRACT_VERSION,
        signedAt,
      },
    }),
  )
  const ownerResult = await resend.emails.send({
    from: siteConfig.emailFrom,
    to: env.CONTACT_TO_EMAIL!,
    replyTo: d.email,
    subject: `Contract copy — ${d.name}`,
    html: ownerHtml,
    text: toPlainText(ownerHtml),
    attachments,
  })
  if (ownerResult.error) console.error('Owner contract copy failed', ownerResult.error)
  const copyNote = ownerResult.error
    ? ' Your copy could not be sent.'
    : ' A copy was sent to your email.'

  if (result.error) {
    return {
      ok: false,
      error: 'send_failed',
      message: `The email to ${d.email} failed.${copyNote}${calendarNote}`,
    }
  }
  return { ok: true, message: `Agreement sent to ${d.email}.${copyNote}${calendarNote}` }
}

/** Booking agreed by phone but the deposit is still owed — hold the slot and
 * email the customer a Stripe Checkout link to pay it themselves. */
export async function sendPaymentLinkAction(
  _prev: AdminActionState,
  formData: FormData,
): Promise<AdminActionState> {
  const parsed = parseBookingForm(formData)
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
