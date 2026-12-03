// How a booking found us. The value is written into the booking's Google
// Calendar event as its own line ("Lead source: facebook"), which the monthly
// marketing report in the ads-mcp repo parses to compute close rate and profit
// per channel. The values and the line format are a contract with that report:
// do not rename a value or change the line without updating the report.

export const LEAD_SOURCES = [
  'facebook',
  'google_ads',
  'google_organic',
  'referral',
  'repeat',
  'other',
] as const

export type LeadSource = (typeof LEAD_SOURCES)[number]

/** Labels for the /admin form and the owner email. Never shown to customers. */
export const LEAD_SOURCE_LABELS: Record<LeadSource, string> = {
  facebook: 'Facebook / Instagram',
  google_ads: 'Google ad',
  google_organic: 'Google search or Maps',
  referral: 'Referral / word of mouth',
  repeat: 'Repeat customer',
  other: 'Other',
}

/** The sources the public /book wizard can set on its own. `referral` and
 * `repeat` can only come from the owner, through /admin. */
export const AUTO_LEAD_SOURCES = ['google_ads', 'facebook', 'google_organic', 'other'] as const

export type AutoLeadSource = (typeof AUTO_LEAD_SOURCES)[number]

export function isLeadSource(value: unknown): value is LeadSource {
  return typeof value === 'string' && (LEAD_SOURCES as readonly string[]).includes(value)
}

/** The exact calendar line for a source, or '' when the value is missing or
 * unknown (bookings made before this field existed). */
export function leadSourceLine(value: unknown): string {
  return isLeadSource(value) ? `Lead source: ${value}` : ''
}

/** `description` with the lead source line appended on its own line; unchanged
 * when there is no valid source. */
export function withLeadSourceLine(description: string, value: unknown): string {
  const line = leadSourceLine(value)
  return line ? `${description}\n${line}` : description
}

const FACEBOOK_UTM_SOURCES = new Set(['facebook', 'fb', 'instagram', 'ig', 'meta'])
const PAID_UTM_MEDIUMS = new Set(['cpc', 'ppc', 'paid', 'paidsearch', 'paid_search'])

function hostOf(url: string): string {
  try {
    return new URL(url).hostname.toLowerCase()
  } catch {
    return ''
  }
}

// facebook.com, m.facebook.com, l.facebook.com, instagram.com, l.instagram.com, fb.com…
function isFacebookHost(host: string): boolean {
  return /(^|\.)(facebook|instagram|fb)\.com$/.test(host)
}

// google.com, www.google.com.mx, maps.google.com, google.co.uk… but not
// google.example.com.
function isGoogleHost(host: string): boolean {
  return /(^|\.)google\.[a-z]{2,3}(\.[a-z]{2})?$/.test(host)
}

/**
 * Classifies one landing from its URL and referrer:
 * 1. A Google Ads click id (gclid, gbraid, wbraid), or utm_source=google with a
 *    paid medium, is `google_ads`.
 * 2. A Facebook click id (fbclid), a Facebook/Instagram utm_source, or a
 *    Facebook/Instagram referrer is `facebook`.
 * 3. utm_source=google (our Business Profile link), the Business Profile
 *    booking link (rwg_token), or a Google referrer is `google_organic`.
 * 4. Anything else is `other`.
 */
export function classifyLeadSource(input: { url: string; referrer: string }): AutoLeadSource {
  let params = new URLSearchParams()
  try {
    params = new URL(input.url).searchParams
  } catch {
    // Not a parseable URL: fall through with no params.
  }
  const utmSource = (params.get('utm_source') ?? '').toLowerCase()
  const utmMedium = (params.get('utm_medium') ?? '').toLowerCase()
  const referrerHost = hostOf(input.referrer)

  if (params.has('gclid') || params.has('gbraid') || params.has('wbraid')) return 'google_ads'
  if (utmSource === 'google' && PAID_UTM_MEDIUMS.has(utmMedium)) return 'google_ads'

  if (params.has('fbclid') || FACEBOOK_UTM_SOURCES.has(utmSource) || isFacebookHost(referrerHost)) {
    return 'facebook'
  }

  if (utmSource === 'google' || params.has('rwg_token') || isGoogleHost(referrerHost)) {
    return 'google_organic'
  }

  return 'other'
}

// --- Remembering the landing source in the visitor's browser ---------------
//
// People often take days to book. The landing source is stored as one word
// plus a timestamp (no click ids, no URLs) and reused for 30 days, so "clicked
// an ad Monday, booked Wednesday by typing the address" still counts as the ad.

const STORAGE_KEY = 'lead-source'
const MEMORY_MS = 30 * 24 * 60 * 60 * 1000

type StorageLike = Pick<Storage, 'getItem' | 'setItem'>

function readStored(storage: StorageLike, now: number): AutoLeadSource | null {
  try {
    const raw = storage.getItem(STORAGE_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw) as { source?: unknown; at?: unknown }
    const known = (AUTO_LEAD_SOURCES as readonly string[]).includes(parsed.source as string)
    if (!known || typeof parsed.at !== 'number') return null
    if (now - parsed.at > MEMORY_MS || now < parsed.at) return null
    return parsed.source as AutoLeadSource
  } catch {
    return null
  }
}

/**
 * Call once per page load. A recognisable source (ad, Facebook, Google)
 * replaces whatever was stored; an unrecognisable one (`other`: direct visit,
 * our own pages, Stripe's return) never overwrites a known source.
 */
export function rememberLandingSource(
  storage: StorageLike,
  landing: { url: string; referrer: string },
  now: number = Date.now(),
): void {
  const source = classifyLeadSource(landing)
  if (source === 'other') return
  try {
    storage.setItem(STORAGE_KEY, JSON.stringify({ source, at: now }))
  } catch {
    // Storage full or blocked: the booking is recorded as `other`.
  }
}

/** The remembered source if it is under 30 days old, otherwise `other`. */
export function recallLeadSource(storage: StorageLike, now: number = Date.now()): AutoLeadSource {
  return readStored(storage, now) ?? 'other'
}
