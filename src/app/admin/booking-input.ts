import { z } from 'zod'
import type { ContractBooking } from '@/lib/contract/terms'
import { hourlyBookingTotal } from '@/lib/data/pricing'
import { LEAD_SOURCES } from '@/lib/lead-source'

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

export type BookingInput = z.output<typeof inputSchema>
export type BookingInputField = keyof z.input<typeof inputSchema>

export function parseBookingForm(formData: FormData) {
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

/** The booking as it appears on the contract. The lead source stays out of it. */
export function toContractBooking(d: BookingInput, signedAt: string): ContractBooking {
  return {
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
}
