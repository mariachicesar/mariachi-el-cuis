import { afterEach, expect, test, vi } from 'vitest'

const send = vi.fn()
const createHoldEvent = vi.fn()
const createDepositCheckoutSession = vi.fn()
const buildAgreementPdf = vi.fn()

vi.mock('@/lib/calendar/google', () => ({ createHoldEvent }))
vi.mock('@/lib/payments/stripe', () => ({ createDepositCheckoutSession }))
vi.mock('@/lib/contract/pdf', () => ({ buildAgreementPdf }))
vi.mock('resend', () => {
  const Resend = vi.fn(function () {
    return { emails: { send } }
  })
  return { Resend }
})
vi.mock('@/lib/env', () => ({
  features: { calendar: true, email: true, stripe: true },
  env: {
    RESEND_API_KEY: 're_x',
    CONTACT_TO_EMAIL: 'owner@example.com',
    NEXT_PUBLIC_SITE_URL: 'https://mariachielcuis.com',
  },
}))

afterEach(() => vi.resetAllMocks())

function formData(fields: Record<string, string>): FormData {
  const fd = new FormData()
  for (const [k, v] of Object.entries(fields)) fd.set(k, v)
  return fd
}

const validFields = {
  name: 'Test Customer',
  email: 'customer@example.com',
  phone: '2135551234',
  address: '123 Main St, Los Angeles, CA 90011',
  eventDate: '2026-12-15',
  startTime: '15:00',
  durationHours: '2',
  packageType: 'hourly',
  total: '1100',
  hourlyRate: '550',
  deposit: '100',
  balanceDue: '1000',
  signatureName: 'Test Customer',
  locale: 'en',
  leadSource: 'facebook',
}

function withoutLeadSource(): Record<string, string> {
  const rest: Record<string, string> = { ...validFields }
  delete rest.leadSource
  return rest
}

function mockHappyPath() {
  createHoldEvent.mockResolvedValue('evt-1')
  createDepositCheckoutSession.mockResolvedValue({ url: 'https://checkout.stripe.com/session-1' })
  buildAgreementPdf.mockResolvedValue(Buffer.from('pdf'))
  send.mockResolvedValue({})
}

test('sendAgreementAction writes the lead source line into the confirmed calendar event', async () => {
  mockHappyPath()
  const { sendAgreementAction } = await import('./actions')
  const result = await sendAgreementAction({ ok: false }, formData(validFields))

  expect(result.ok).toBe(true)
  const event = createHoldEvent.mock.calls[0]![0]
  expect(event.summary).toBe('Booking confirmed — Test Customer')
  expect(event.description.split('\n')).toContain('Lead source: facebook')
  // Existing lines are unchanged.
  expect(event.description).toContain('Deposit paid: $100')
  expect(event.description).toContain('Booked by phone, signed by Test Customer')
})

test('sendAgreementAction keeps the lead source out of the customer email and agreement', async () => {
  mockHappyPath()
  const { sendAgreementAction } = await import('./actions')
  await sendAgreementAction({ ok: false }, formData({ ...validFields, leadSource: 'google_ads' }))

  const email = send.mock.calls[0]![0]
  expect(email.to).toBe('customer@example.com')
  expect(email.html).not.toMatch(/lead source|google_ads|Google ad/i)
  const agreementBooking = buildAgreementPdf.mock.calls[0]![0]
  expect(JSON.stringify(agreementBooking)).not.toMatch(/leadSource|google_ads/)
})

test('a 1.5-hour hourly booking charges rate × 1.5 + 10% and books 90 minutes', async () => {
  mockHappyPath()
  const { sendAgreementAction } = await import('./actions')
  const result = await sendAgreementAction(
    { ok: false },
    // An empty total falls back to the calculated price.
    formData({ ...validFields, durationHours: '1.5', total: '', balanceDue: '807.5' }),
  )

  expect(result.ok).toBe(true)
  const agreementBooking = buildAgreementPdf.mock.calls[0]![0]
  expect(agreementBooking.enforcedHours).toBe(1.5)
  expect(agreementBooking.total).toBe(907.5)
  const event = createHoldEvent.mock.calls[0]![0]
  expect(event.endUtc.getTime() - event.startUtc.getTime()).toBe(90 * 60 * 1000)
  expect(event.description.split('\n')).toEqual(
    expect.arrayContaining(['Hours: 1.5', 'Half-hour rate: +10%', 'Total: $907.5']),
  )
})

test('the owner can type over the calculated hourly total (e.g. quoted without the 10%)', async () => {
  mockHappyPath()
  const { sendAgreementAction } = await import('./actions')
  const result = await sendAgreementAction(
    { ok: false },
    formData({ ...validFields, durationHours: '1.5', total: '825', balanceDue: '725' }),
  )

  expect(result.ok).toBe(true)
  expect(buildAgreementPdf.mock.calls[0]![0].total).toBe(825)
  const lines = createHoldEvent.mock.calls[0]![0].description.split('\n')
  expect(lines).toContain('Total: $825')
  expect(lines).toContain('Total set by owner (calculated: $907.5)')
  expect(lines).not.toContain('Half-hour rate: +10%')
})

test('a total equal to the calculated one is not marked as changed', async () => {
  mockHappyPath()
  const { sendAgreementAction } = await import('./actions')
  await sendAgreementAction({ ok: false }, formData({ ...validFields, total: '1100' }))
  const lines = createHoldEvent.mock.calls[0]![0].description.split('\n')
  expect(lines).toContain('Total: $1100')
  expect(lines.some((l: string) => l.startsWith('Total set by owner'))).toBe(false)
})

test('the 7-songs package still requires a total', async () => {
  mockHappyPath()
  const { sendAgreementAction } = await import('./actions')
  const result = await sendAgreementAction(
    { ok: false },
    formData({ ...validFields, packageType: 'seven_songs', hourlyRate: '', total: '' }),
  )
  expect(result.ok).toBe(false)
  expect(result.fieldErrors?.total).toBeDefined()
})

test('durations that are not whole or half hours are rejected', async () => {
  mockHappyPath()
  const { sendAgreementAction } = await import('./actions')
  const result = await sendAgreementAction({ ok: false }, formData({ ...validFields, durationHours: '1.25' }))
  expect(result.ok).toBe(false)
  expect(result.fieldErrors?.durationHours).toBeDefined()
})

test('sendPaymentLinkAction writes the lead source to the hold event and the Stripe metadata', async () => {
  mockHappyPath()
  const { sendPaymentLinkAction } = await import('./actions')
  const result = await sendPaymentLinkAction({ ok: false }, formData({ ...validFields, leadSource: 'referral' }))

  expect(result.ok).toBe(true)
  const event = createHoldEvent.mock.calls[0]![0]
  expect(event.summary).toBe('HOLD — awaiting deposit — Test Customer')
  expect(event.description.split('\n')).toContain('Lead source: referral')
  const session = createDepositCheckoutSession.mock.calls[0]![0]
  expect(session.metadata.leadSource).toBe('referral')
  // The payment-link email goes to the customer and must not mention it.
  expect(send.mock.calls[0]![0].html).not.toMatch(/lead source|referral/i)
})

test.each(['sendAgreementAction', 'sendPaymentLinkAction'] as const)(
  '%s requires a lead source',
  async (action) => {
    const actions = await import('./actions')
    const result = await actions[action]({ ok: false }, formData(withoutLeadSource()))

    expect(result.ok).toBe(false)
    expect(result.error).toBe('validation')
    expect(result.fieldErrors?.leadSource).toBeTruthy()
    expect(createHoldEvent).not.toHaveBeenCalled()
    expect(send).not.toHaveBeenCalled()
  },
)

test('rejects a lead source that is a label or an unknown value', async () => {
  const { sendAgreementAction } = await import('./actions')
  const result = await sendAgreementAction(
    { ok: false },
    formData({ ...validFields, leadSource: 'Facebook / Instagram' }),
  )
  expect(result.error).toBe('validation')
  expect(result.fieldErrors?.leadSource).toBeTruthy()
})

test.each(['facebook', 'google_ads', 'google_organic', 'referral', 'repeat', 'other'])(
  'accepts the lead source %s',
  async (leadSource) => {
    mockHappyPath()
    const { sendAgreementAction } = await import('./actions')
    const result = await sendAgreementAction({ ok: false }, formData({ ...validFields, leadSource }))
    expect(result.ok).toBe(true)
    expect(createHoldEvent.mock.calls[0]![0].description).toContain(`\nLead source: ${leadSource}`)
  },
)

function emailTo(address: string) {
  return send.mock.calls.map((c) => c[0]).find((email) => email.to === address)
}

const CONTRACT = [
  { filename: 'performance-agreement.pdf', content: Buffer.from('pdf').toString('base64') },
]

test('sendAgreementAction emails the owner a copy with the same contract PDF', async () => {
  mockHappyPath()
  const { sendAgreementAction } = await import('./actions')
  const result = await sendAgreementAction({ ok: false }, formData(validFields))

  expect(emailTo('customer@example.com').attachments).toEqual(CONTRACT)
  const copy = emailTo('owner@example.com')
  expect(copy.attachments).toEqual(CONTRACT)
  expect(copy.subject).toBe('Contract copy — Test Customer')
  expect(copy.html).toContain('2135551234')
  expect(result.ok).toBe(true)
  expect(result.message).toContain('A copy was sent to your email')
})

test('the owner still gets the contract when the customer email is refused', async () => {
  mockHappyPath()
  send.mockImplementation(async ({ to }) =>
    to === 'customer@example.com' ? { error: { message: 'bounced' } } : {},
  )
  const { sendAgreementAction } = await import('./actions')
  const result = await sendAgreementAction({ ok: false }, formData(validFields))

  expect(emailTo('owner@example.com').attachments).toEqual(CONTRACT)
  expect(result.ok).toBe(false)
  expect(result.error).toBe('send_failed')
  expect(result.message).toContain('A copy was sent to your email')
})

test('a failed owner copy is reported but the agreement still counts as sent', async () => {
  mockHappyPath()
  send.mockImplementation(async ({ to }) =>
    to === 'owner@example.com' ? { error: { message: 'refused' } } : {},
  )
  const { sendAgreementAction } = await import('./actions')
  const result = await sendAgreementAction({ ok: false }, formData(validFields))

  expect(result.ok).toBe(true)
  expect(result.message).toContain('Agreement sent to customer@example.com')
  expect(result.message).toContain('Your copy could not be sent')
})

test('a contract PDF that cannot be created is reported, not called sent', async () => {
  mockHappyPath()
  buildAgreementPdf.mockRejectedValue(new Error('pdf boom'))
  const { sendAgreementAction } = await import('./actions')
  const result = await sendAgreementAction({ ok: false }, formData(validFields))

  expect(result.ok).toBe(false)
  expect(result.error).toBe('pdf_failed')
  // The confirmation still goes out, without claiming a contract is attached.
  expect(emailTo('customer@example.com').html).not.toContain('agreement is attached')
})
