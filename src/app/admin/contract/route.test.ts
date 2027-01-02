import { afterEach, expect, test, vi } from 'vitest'

const buildAgreementPdf = vi.fn()

vi.mock('@/lib/contract/pdf', () => ({ buildAgreementPdf }))

afterEach(() => vi.resetAllMocks())

const validFields = {
  name: 'Test Customer',
  email: 'customer@example.com',
  phone: '2135551234',
  address: '123 Main St, Los Angeles, CA 90011',
  eventDate: '2026-12-15',
  startTime: '15:00',
  durationHours: '1.5',
  packageType: 'hourly',
  total: '825',
  hourlyRate: '550',
  deposit: '100',
  balanceDue: '725',
  signatureName: 'Test Customer',
  locale: 'en',
  leadSource: 'facebook',
}

function request(fields: Record<string, string>): Request {
  return new Request('https://mariachielcuis.com/admin/contract', {
    method: 'POST',
    body: new URLSearchParams(fields),
  })
}

test('shows the contract for the submitted booking as an uncached PDF in the browser', async () => {
  buildAgreementPdf.mockResolvedValue(Buffer.from('%PDF-fake'))
  const { POST } = await import('./route')
  const res = await POST(request(validFields))

  expect(res.status).toBe(200)
  expect(res.headers.get('content-type')).toBe('application/pdf')
  expect(res.headers.get('content-disposition')).toMatch(/^inline/)
  expect(res.headers.get('cache-control')).toBe('no-store')
  expect(await res.text()).toBe('%PDF-fake')
  const booking = buildAgreementPdf.mock.calls[0]![0]
  expect(booking).toMatchObject({
    name: 'Test Customer',
    enforcedHours: 1.5,
    total: 825,
    deposit: 100,
    balanceDue: 725,
    locale: 'en',
  })
  expect(booking).not.toHaveProperty('leadSource')
})

test('names the fields to fix instead of creating a contract with bad details', async () => {
  const { POST } = await import('./route')
  const res = await POST(request({ ...validFields, eventDate: '' }))

  expect(res.status).toBe(400)
  expect(await res.text()).toContain('eventDate')
  expect(buildAgreementPdf).not.toHaveBeenCalled()
})
