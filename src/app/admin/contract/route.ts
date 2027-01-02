import { z } from 'zod'
import { buildAgreementPdf } from '@/lib/contract/pdf'
import { parseBookingForm, toContractBooking } from '../booking-input'

export const runtime = 'nodejs'

/** Opens the contract for the admin form's booking without emailing anyone or
 * touching the calendar. Behind the same Basic Auth as /admin (src/proxy.ts). */
export async function POST(req: Request): Promise<Response> {
  const parsed = parseBookingForm(await req.formData())
  if (!parsed.success) {
    const fields = Object.keys(z.flattenError(parsed.error).fieldErrors).join(', ')
    return new Response(`Go back and check these fields: ${fields}`, { status: 400 })
  }

  const now = new Date().toISOString()
  const pdf = await buildAgreementPdf(toContractBooking(parsed.data, now), now)
  return new Response(new Uint8Array(pdf), {
    headers: {
      'Content-Type': 'application/pdf',
      'Content-Disposition': 'inline; filename="performance-agreement.pdf"',
      'Cache-Control': 'no-store',
    },
  })
}
