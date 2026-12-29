import { afterEach, expect, test, vi } from 'vitest'
import { GeocodeConfigurationError, geocodeAddress, staticMapUrl, suggestAddresses } from './geocode'

afterEach(() => {
  vi.unstubAllGlobals()
})

function mockFetchOnce(body: unknown, ok = true) {
  vi.stubGlobal(
    'fetch',
    vi.fn().mockResolvedValue({ ok, json: () => Promise.resolve(body) }),
  )
}

test('parses county and state from a successful geocode', async () => {
  mockFetchOnce({
    status: 'OK',
    results: [
      {
        geometry: { location: { lat: 34.0, lng: -118.25 } },
        address_components: [
          { long_name: 'Los Angeles County', short_name: 'Los Angeles County', types: ['administrative_area_level_2', 'political'] },
          { long_name: 'California', short_name: 'CA', types: ['administrative_area_level_1', 'political'] },
        ],
      },
    ],
  })

  const result = await geocodeAddress('123 Main St, Los Angeles, CA')
  expect(result).toEqual({ lat: 34.0, lng: -118.25, county: 'Los Angeles County', state: 'CA' })
})

test('returns null on ZERO_RESULTS', async () => {
  mockFetchOnce({ status: 'ZERO_RESULTS', results: [] })
  expect(await geocodeAddress('not a real address')).toBeNull()
})

test('returns formatted address suggestions from matching geocodes', async () => {
  mockFetchOnce({
    status: 'OK',
    results: [
      { formatted_address: '123 Main St, Los Angeles, CA 90011, USA', geometry: { location: { lat: 34, lng: -118 } }, address_components: [] },
      { formatted_address: '123 Main St, Bell, CA 90201, USA', geometry: { location: { lat: 34.1, lng: -118.2 } }, address_components: [] },
    ],
  })

  await expect(suggestAddresses('123 Main St')).resolves.toEqual([
    '123 Main St, Los Angeles, CA 90011, USA',
    '123 Main St, Bell, CA 90201, USA',
  ])
})

test('throws a configuration error when Google rejects the API key', async () => {
  mockFetchOnce({ status: 'REQUEST_DENIED', error_message: 'API key restriction mismatch', results: [] })
  await expect(geocodeAddress('90011')).rejects.toBeInstanceOf(GeocodeConfigurationError)
})

test('throws a configuration error when Google is over its query limit', async () => {
  mockFetchOnce({ status: 'OVER_QUERY_LIMIT', error_message: 'You have exceeded your rate-limit', results: [] })
  await expect(suggestAddresses('200 N Spring St')).rejects.toBeInstanceOf(GeocodeConfigurationError)
})

test('logs the outage reason, without the API key, when Google refuses the request', async () => {
  const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {})
  mockFetchOnce({ status: 'REQUEST_DENIED', error_message: 'You must enable Billing on the Google Cloud Project', results: [] })

  await expect(suggestAddresses('200 N Spring St')).rejects.toBeInstanceOf(GeocodeConfigurationError)

  // One line for Google's refusal, one for the backup lookup failing after it.
  expect(errorSpy).toHaveBeenCalledTimes(2)
  const logged = errorSpy.mock.calls[0]!.join(' ')
  expect(logged).toContain('REQUEST_DENIED')
  expect(logged).toContain('enable Billing')
  expect(errorSpy.mock.calls.flat().join(' ')).not.toContain('key=')
  errorSpy.mockRestore()
})

test('returns null on a non-OK HTTP response', async () => {
  mockFetchOnce({}, false)
  expect(await geocodeAddress('anything')).toBeNull()
})

test('builds a static map URL with the marker centered on the coordinates', () => {
  const url = new URL(staticMapUrl(34.0074, -118.2587))
  expect(url.hostname).toBe('maps.googleapis.com')
  expect(url.searchParams.get('center')).toBe('34.0074,-118.2587')
  expect(url.searchParams.get('markers')).toBe('color:gold|34.0074,-118.2587')
})

test('county/state are null, not throwing, when components are missing', async () => {
  mockFetchOnce({
    status: 'OK',
    results: [{ geometry: { location: { lat: 1, lng: 2 } }, address_components: [] }],
  })
  expect(await geocodeAddress('somewhere')).toEqual({ lat: 1, lng: 2, county: null, state: null })
})

// Backup lookup: when Google refuses (billing off, key rejected, quota), the
// US Census geocoder answers so the booking form keeps pricing events.
const GOOGLE_DENIED = { status: 'REQUEST_DENIED', error_message: 'You must enable Billing', results: [] }
const CENSUS_MATCH = {
  result: {
    addressMatches: [
      {
        matchedAddress: '4300 E OLYMPIC BLVD, LOS ANGELES, CA, 90023',
        coordinates: { x: -118.18, y: 34.0188 },
        addressComponents: { state: 'CA' },
        geographies: { Counties: [{ NAME: 'Los Angeles County' }] },
      },
    ],
  },
}

function mockGoogleThenCensus(census: unknown, censusOk = true) {
  const fetchMock = vi.fn((input: string | URL) => {
    const host = new URL(String(input)).hostname
    if (host === 'maps.googleapis.com') {
      return Promise.resolve({ ok: true, json: () => Promise.resolve(GOOGLE_DENIED) })
    }
    return Promise.resolve({ ok: censusOk, json: () => Promise.resolve(census) })
  })
  vi.stubGlobal('fetch', fetchMock)
  return fetchMock
}

test('falls back to the Census geocoder when Google refuses the request', async () => {
  const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {})
  const fetchMock = mockGoogleThenCensus(CENSUS_MATCH)

  await expect(geocodeAddress('4300 E Olympic Blvd, Los Angeles, CA')).resolves.toEqual({
    lat: 34.0188,
    lng: -118.18,
    county: 'Los Angeles County',
    state: 'CA',
  })

  const censusUrl = new URL(String(fetchMock.mock.calls[1]![0]))
  expect(censusUrl.hostname).toBe('geocoding.geo.census.gov')
  expect(censusUrl.searchParams.get('address')).toBe('4300 E Olympic Blvd, Los Angeles, CA')
  expect(censusUrl.searchParams.has('key')).toBe(false)
  errorSpy.mockRestore()
})

test('suggests Census matches when Google refuses the request', async () => {
  const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {})
  mockGoogleThenCensus(CENSUS_MATCH)
  await expect(suggestAddresses('4300 E Olympic Blvd 90023')).resolves.toEqual([
    '4300 E OLYMPIC BLVD, LOS ANGELES, CA, 90023',
  ])
  errorSpy.mockRestore()
})

test('fallback returns no match, not an outage, when the Census finds nothing', async () => {
  const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {})
  mockGoogleThenCensus({ result: { addressMatches: [] } })
  await expect(geocodeAddress('4300 E Olympic')).resolves.toBeNull()
  await expect(suggestAddresses('4300 E Olympic')).resolves.toEqual([])
  errorSpy.mockRestore()
})

test('reports an outage when Google refuses and the Census geocoder is down too', async () => {
  const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {})
  mockGoogleThenCensus({}, false)
  await expect(geocodeAddress('4300 E Olympic Blvd, Los Angeles, CA')).rejects.toBeInstanceOf(
    GeocodeConfigurationError,
  )
  errorSpy.mockRestore()
})
