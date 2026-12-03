import { describe, expect, it } from 'vitest'
import {
  classifyLeadSource,
  leadSourceLine,
  recallLeadSource,
  rememberLandingSource,
  withLeadSourceLine,
} from './lead-source'

const SITE = 'https://mariachielcuis.com'

function memoryStorage(initial: Record<string, string> = {}) {
  const data = new Map(Object.entries(initial))
  return {
    getItem: (k: string) => data.get(k) ?? null,
    setItem: (k: string, v: string) => void data.set(k, v),
  }
}

describe('leadSourceLine', () => {
  it('writes the exact line the report parses', () => {
    expect(leadSourceLine('facebook')).toBe('Lead source: facebook')
    expect(leadSourceLine('google_organic')).toBe('Lead source: google_organic')
  })

  it('is empty for a missing or unknown value', () => {
    expect(leadSourceLine(undefined)).toBe('')
    expect(leadSourceLine('')).toBe('')
    expect(leadSourceLine('Facebook / Instagram')).toBe('')
  })
})

describe('withLeadSourceLine', () => {
  it('appends the line on its own line', () => {
    expect(withLeadSourceLine('Package: hourly\nHours: 2', 'repeat')).toBe(
      'Package: hourly\nHours: 2\nLead source: repeat',
    )
  })

  it('leaves the description unchanged without a valid source', () => {
    expect(withLeadSourceLine('Package: hourly', undefined)).toBe('Package: hourly')
  })
})

describe('classifyLeadSource', () => {
  const cases: [string, string, string, string][] = [
    ['gclid', `${SITE}/book?gclid=abc`, '', 'google_ads'],
    ['gbraid', `${SITE}/book?gbraid=abc`, '', 'google_ads'],
    ['wbraid', `${SITE}/book?wbraid=abc`, '', 'google_ads'],
    ['google utm with cpc medium', `${SITE}/book?utm_source=google&utm_medium=cpc`, '', 'google_ads'],
    ['gclid beats a google referrer', `${SITE}/book?gclid=abc`, 'https://www.google.com/', 'google_ads'],
    ['fbclid', `${SITE}/?fbclid=abc`, '', 'facebook'],
    ['facebook utm_source', `${SITE}/?utm_source=facebook`, '', 'facebook'],
    ['instagram utm_source, any case', `${SITE}/?utm_source=Instagram`, '', 'facebook'],
    ['facebook link shim referrer', `${SITE}/`, 'https://l.facebook.com/', 'facebook'],
    ['instagram referrer', `${SITE}/`, 'https://www.instagram.com/', 'facebook'],
    ['google referrer with no gclid', `${SITE}/`, 'https://www.google.com/', 'google_organic'],
    ['regional google referrer', `${SITE}/`, 'https://www.google.com.mx/', 'google_organic'],
    [
      'business profile link',
      `${SITE}/?utm_source=google&utm_medium=organic&utm_campaign=gbp`,
      '',
      'google_organic',
    ],
    ['business profile booking link', `${SITE}/book?rwg_token=abc`, '', 'google_organic'],
    ['direct visit', `${SITE}/`, '', 'other'],
    ['our own pages', `${SITE}/book`, `${SITE}/`, 'other'],
    ['another site', `${SITE}/`, 'https://www.yelp.com/biz/mariachi-el-cuis-los-angeles', 'other'],
    ['a look-alike host', `${SITE}/`, 'https://google.example.com/', 'other'],
    ['an unparseable url', 'not a url', 'also not a url', 'other'],
  ]

  it.each(cases)('%s', (_name, url, referrer, expected) => {
    expect(classifyLeadSource({ url, referrer })).toBe(expected)
  })
})

describe('remembering the landing source', () => {
  const DAY = 24 * 60 * 60 * 1000
  const t0 = Date.UTC(2026, 11, 1)

  it('recalls a known source on a later direct visit', () => {
    const storage = memoryStorage()
    rememberLandingSource(storage, { url: `${SITE}/book?gclid=abc`, referrer: '' }, t0)
    rememberLandingSource(storage, { url: `${SITE}/book`, referrer: '' }, t0 + 2 * DAY)
    expect(recallLeadSource(storage, t0 + 2 * DAY)).toBe('google_ads')
  })

  it('lets a newer known source replace an older one', () => {
    const storage = memoryStorage()
    rememberLandingSource(storage, { url: `${SITE}/?fbclid=abc`, referrer: '' }, t0)
    rememberLandingSource(storage, { url: `${SITE}/`, referrer: 'https://www.google.com/' }, t0 + DAY)
    expect(recallLeadSource(storage, t0 + DAY)).toBe('google_organic')
  })

  it('forgets after 30 days', () => {
    const storage = memoryStorage()
    rememberLandingSource(storage, { url: `${SITE}/?fbclid=abc`, referrer: '' }, t0)
    expect(recallLeadSource(storage, t0 + 30 * DAY)).toBe('facebook')
    expect(recallLeadSource(storage, t0 + 31 * DAY)).toBe('other')
  })

  it('stores only the source word and a timestamp, never the click id', () => {
    const storage = memoryStorage()
    rememberLandingSource(storage, { url: `${SITE}/book?gclid=SECRET123`, referrer: '' }, t0)
    expect(storage.getItem('lead-source')).toBe(JSON.stringify({ source: 'google_ads', at: t0 }))
  })

  it('is `other` when nothing is stored, the value is corrupt, or storage throws', () => {
    expect(recallLeadSource(memoryStorage(), t0)).toBe('other')
    expect(recallLeadSource(memoryStorage({ 'lead-source': '{not json' }), t0)).toBe('other')
    expect(recallLeadSource(memoryStorage({ 'lead-source': '{"source":"referral","at":1}' }), t0)).toBe('other')
    const broken = {
      getItem: () => {
        throw new Error('blocked')
      },
      setItem: () => {
        throw new Error('blocked')
      },
    }
    expect(() => rememberLandingSource(broken, { url: `${SITE}/?fbclid=a`, referrer: '' }, t0)).not.toThrow()
    expect(recallLeadSource(broken, t0)).toBe('other')
  })
})
