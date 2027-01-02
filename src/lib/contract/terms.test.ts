import { describe, expect, test } from 'vitest'
import {
  buildAgreementText,
  CONTRACT_VERSION,
  formatSignedAt,
  formatStartTime,
  getClauses,
  type ContractBooking,
} from './terms'

const booking: ContractBooking = {
  name: 'María García',
  email: 'maria@example.com',
  phone: '6265551234',
  eventDate: '2026-10-03',
  startTime: '18:00',
  enforcedHours: 2,
  packageType: 'hourly',
  address: '123 Main St, Los Angeles, CA 90011',
  total: 1000,
  deposit: 100,
  balanceDue: 900,
  locale: 'es',
  signatureName: 'María García',
  signedAt: '2026-09-15T12:00:00.000Z',
}

test('CONTRACT_VERSION is a dated version string', () => {
  expect(CONTRACT_VERSION).toMatch(/^\d{4}-\d{2}-\d{2}$/)
})

describe('formatStartTime', () => {
  test('converts 24h to 12h with AM/PM', () => {
    expect(formatStartTime('16:30', 'en')).toBe('4:30 PM')
    expect(formatStartTime('07:00', 'en')).toBe('7:00 AM')
    expect(formatStartTime('00:00', 'en')).toBe('12:00 AM')
    expect(formatStartTime('12:00', 'en')).toBe('12:00 PM')
  })

  test('uses a. m./p. m. in Spanish', () => {
    expect(formatStartTime('16:30', 'es')).toBe('4:30 p. m.')
    expect(formatStartTime('07:00', 'es')).toBe('7:00 a. m.')
  })
})

describe('getClauses', () => {
  test('both locales return all clauses with headings and bodies', () => {
    for (const locale of ['es', 'en'] as const) {
      const clauses = getClauses(locale)
      expect(clauses.length).toBe(8)
      for (const clause of clauses) {
        expect(clause.heading.length).toBeGreaterThan(0)
        expect(clause.body.length).toBeGreaterThan(0)
      }
    }
  })

  test('clauses cover the owner-required terms', () => {
    const es = buildAgreementText(booking)
    expect(es).toContain('Zelle')
    expect(es).toContain('3 días hábiles')
    expect(es).toContain('15 minutos')
    expect(es).toContain('45 minutos')
    expect(es).toContain('80%')
    expect(es).toContain('igual o superior')
    expect(es).toContain('costo adicional') // insurance
    expect(es).toContain('Televisión')
  })

  test('a 1.5-hour booking gets the 40 / 10 / 40 set structure in both languages', () => {
    for (const locale of ['es', 'en'] as const) {
      const text = buildAgreementText({ ...booking, locale, enforcedHours: 1.5 })
      expect(text).toMatch(/40 minut/)
      expect(text).toMatch(/10[ -]minut/)
      expect(text).not.toMatch(/45 minut/)
      expect(getClauses(locale, 1.5).length).toBe(8)
    }
  })

  test('money shows cents only when there are cents', () => {
    const text = buildAgreementText({ ...booking, total: 907.5, deposit: 100, balanceDue: 807.5 })
    expect(text).toContain('$907.50')
    expect(text).toContain('$100\n')
    expect(text).toContain('$807.50')
    expect(text).not.toMatch(/\$907\.5\b(?!0)/)
  })

  test('other durations keep the standard set structure', () => {
    for (const hours of [1, 2, 2.5, 3]) {
      const text = buildAgreementText({ ...booking, enforcedHours: hours })
      expect(text).toContain('45 minutos')
      expect(text).not.toMatch(/40 minut/)
    }
  })
})

describe('buildAgreementText', () => {
  test('interpolates booking values, signature, and version', () => {
    const text = buildAgreementText(booking)
    expect(text).toContain('María García')
    expect(text).toContain('maria@example.com')
    expect(text).toContain('2026-10-03')
    expect(text).toContain('123 Main St, Los Angeles, CA 90011')
    expect(text).toContain('$1000')
    expect(text).toContain('$100')
    expect(text).toContain('$900')
    expect(text).toContain(CONTRACT_VERSION)
    expect(text).toContain('15 de septiembre de 2026, 5:00 a. m. PDT')
  })

  test('renders in English', () => {
    const text = buildAgreementText({ ...booking, locale: 'en' })
    expect(text).toContain('Performance Agreement')
    expect(text).toContain('3 business days')
    expect(text).toContain('equal or greater talent')
  })
})

test('signing times read as Los Angeles dates, not UTC', () => {
  // 04:42 UTC on Jan 2 is still the evening of Jan 1 in Los Angeles.
  expect(formatSignedAt('2027-01-02T04:42:30.477Z', 'en')).toBe('January 1, 2027, 8:42 PM PST')
  expect(formatSignedAt('2027-01-02T04:42:30.477Z', 'es')).toBe('1 de enero de 2027, 8:42 p. m. PST')
  expect(formatSignedAt('2027-07-02T04:42:30.477Z', 'en')).toBe('July 1, 2027, 9:42 PM PDT')
})
