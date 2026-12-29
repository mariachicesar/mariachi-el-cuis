import 'server-only'
import { env } from '@/lib/env'

export type GeocodeResult = { lat: number; lng: number; county: string | null; state: string | null }

type GoogleGeocodeComponent = { long_name: string; short_name: string; types: string[] }
type GoogleGeocodeResponse = {
  status: string
  error_message?: string
  results: {
    formatted_address?: string
    geometry: { location: { lat: number; lng: number } }
    address_components: GoogleGeocodeComponent[]
  }[]
}

// No address lookup is working: Google refused (key rejected, billing off, or a
// quota hit) and the backup below failed too. Callers show the call/WhatsApp
// fallback until someone fixes it in Google Cloud.
export class GeocodeConfigurationError extends Error {}

const OUTAGE_STATUSES = new Set(['REQUEST_DENIED', 'OVER_DAILY_LIMIT', 'OVER_QUERY_LIMIT'])

class GoogleRefusedError extends Error {}

async function requestGeocodes(address: string): Promise<GoogleGeocodeResponse | null> {
  const url = new URL('https://maps.googleapis.com/maps/api/geocode/json')
  url.searchParams.set('address', address)
  url.searchParams.set('key', env.GOOGLE_MAPS_API_KEY!)

  const res = await fetch(url.toString())
  if (!res.ok) return null

  const data = (await res.json()) as GoogleGeocodeResponse
  if (OUTAGE_STATUSES.has(data.status)) {
    // Logged so an outage shows up in the server logs the same day (Dec 2026:
    // billing was off for weeks and the form only said "no matching addresses").
    console.error(`[geocode] Google Maps refused the request: ${data.status} — ${data.error_message ?? ''}`)
    throw new GoogleRefusedError(data.error_message ?? data.status)
  }
  return data
}

// Backup for when Google refuses: the US Census Bureau geocoder. Free, no key,
// no billing. It only matches US street addresses that include a city or ZIP
// (no venue names, no partial typing), which is enough to price an event; the
// form already asks for street, city or ZIP when nothing matches.
type CensusMatch = {
  matchedAddress: string
  coordinates: { x: number; y: number }
  addressComponents?: { state?: string }
  geographies?: { Counties?: { NAME?: string }[] }
}
type CensusResponse = { result?: { addressMatches?: CensusMatch[] } }

const CENSUS_TIMEOUT_MS = 6000

async function requestCensusMatches(address: string): Promise<CensusMatch[]> {
  const url = new URL('https://geocoding.geo.census.gov/geocoder/geographies/onelineaddress')
  url.searchParams.set('address', address)
  url.searchParams.set('benchmark', 'Public_AR_Current')
  url.searchParams.set('vintage', 'Current_Current')
  url.searchParams.set('layers', 'Counties')
  url.searchParams.set('format', 'json')

  try {
    const res = await fetch(url.toString(), { signal: AbortSignal.timeout(CENSUS_TIMEOUT_MS) })
    if (!res.ok) throw new Error(`HTTP ${res.status}`)
    const matches = ((await res.json()) as CensusResponse).result?.addressMatches
    if (!Array.isArray(matches)) throw new Error('unexpected response')
    return matches
  } catch (error) {
    console.error(`[geocode] Census backup lookup failed: ${error instanceof Error ? error.message : String(error)}`)
    throw new GeocodeConfigurationError('Google refused the request and the Census backup failed')
  }
}

export async function suggestAddresses(query: string): Promise<string[]> {
  let data
  try {
    data = await requestGeocodes(query)
  } catch (error) {
    if (!(error instanceof GoogleRefusedError)) throw error
    return (await requestCensusMatches(query)).map((match) => match.matchedAddress).slice(0, 5)
  }
  if (!data || data.status !== 'OK') return []
  return data.results
    .map((result) => result.formatted_address)
    .filter((address): address is string => Boolean(address))
    .slice(0, 5)
}

export function staticMapUrl(lat: number, lng: number): string {
  const url = new URL('https://maps.googleapis.com/maps/api/staticmap')
  url.searchParams.set('center', `${lat},${lng}`)
  url.searchParams.set('zoom', '14')
  url.searchParams.set('size', '600x300')
  url.searchParams.set('scale', '2')
  url.searchParams.set('markers', `color:gold|${lat},${lng}`)
  url.searchParams.set('key', env.GOOGLE_MAPS_API_KEY!)
  return url.toString()
}

export async function geocodeAddress(address: string): Promise<GeocodeResult | null> {
  let data
  try {
    data = await requestGeocodes(address)
  } catch (error) {
    if (!(error instanceof GoogleRefusedError)) throw error
    const match = (await requestCensusMatches(address))[0]
    if (!match) return null
    return {
      lat: match.coordinates.y,
      lng: match.coordinates.x,
      county: match.geographies?.Counties?.[0]?.NAME ?? null,
      state: match.addressComponents?.state ?? null,
    }
  }
  if (!data) return null
  if (data.status !== 'OK' || data.results.length === 0) return null

  const { geometry, address_components: components } = data.results[0]!
  const county =
    components.find((c) => c.types.includes('administrative_area_level_2'))?.long_name ?? null
  const state =
    components.find((c) => c.types.includes('administrative_area_level_1'))?.short_name ?? null

  return { lat: geometry.location.lat, lng: geometry.location.lng, county, state }
}
