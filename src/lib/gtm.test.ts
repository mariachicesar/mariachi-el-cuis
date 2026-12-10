import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import {
  claimConversionOnce,
  consumePendingConversion,
  gtagEvent,
  hasStripeCheckoutSession,
  markConversionPending,
  PENDING_CONVERSION_TTL_MS,
  metaTrack,
  pushDataLayerEvent,
  trackConversion,
} from './gtm'

type TestWindow = { dataLayer?: unknown[]; gtag?: unknown; fbq?: unknown }

describe('analytics helpers', () => {
  let win: TestWindow

  beforeEach(() => {
    win = {}
    vi.stubGlobal('window', win)
  })

  afterEach(() => {
    vi.unstubAllGlobals()
    vi.useRealTimers()
  })

  it('pushes plain GTM events onto the dataLayer', () => {
    pushDataLayerEvent('estimate_sent', { a: 1 })
    expect(win.dataLayer).toEqual([{ event: 'estimate_sent', a: 1 }])
  })

  it('sends GA4 events through window.gtag when present', () => {
    const gtag = vi.fn()
    win.gtag = gtag
    gtagEvent('generate_lead', { lead_source: 'contact_form' })
    expect(gtag).toHaveBeenCalledWith('event', 'generate_lead', { lead_source: 'contact_form' })
  })

  it('falls back to queuing an Arguments object that gtag.js can read', () => {
    gtagEvent('generate_lead', { lead_source: 'quote_sent' })
    const entry = win.dataLayer![0] as IArguments
    expect(Object.prototype.toString.call(entry)).toBe('[object Arguments]')
    expect(Array.from(entry)).toEqual(['event', 'generate_lead', { lead_source: 'quote_sent' }])
  })

  it('fires the Meta event immediately when fbq is ready', () => {
    const fbq = vi.fn()
    win.fbq = fbq
    metaTrack('Lead')
    expect(fbq).toHaveBeenCalledWith('track', 'Lead')
  })

  it('waits for fbq to appear, then fires once', () => {
    vi.useFakeTimers()
    const fbq = vi.fn()
    metaTrack('Lead', { intervalMs: 100, timeoutMs: 1000 })
    vi.advanceTimersByTime(300)
    win.fbq = fbq
    vi.advanceTimersByTime(2000)
    expect(fbq).toHaveBeenCalledTimes(1)
  })

  it('stops polling when cancelled', () => {
    vi.useFakeTimers()
    const fbq = vi.fn()
    const cancel = metaTrack('Lead', { intervalMs: 100 })
    cancel()
    win.fbq = fbq
    vi.advanceTimersByTime(1000)
    expect(fbq).not.toHaveBeenCalled()
  })

  it('sends the named conversion and generate_lead to GA4, and the event to the dataLayer', () => {
    const gtag = vi.fn()
    win.gtag = gtag
    trackConversion({ event: 'booking_confirmed', leadSource: 'booking_deposit' })
    expect(win.dataLayer).toEqual([{ event: 'booking_confirmed' }])
    expect(gtag).toHaveBeenCalledWith('event', 'booking_confirmed', { lead_source: 'booking_deposit' })
    expect(gtag).toHaveBeenCalledWith('event', 'generate_lead', { lead_source: 'booking_deposit' })
    expect(gtag).toHaveBeenCalledTimes(2)
  })

  it('fires Meta Lead only when metaLead is set', () => {
    const fbq = vi.fn()
    win.fbq = fbq
    win.gtag = vi.fn()
    trackConversion({ event: 'contact_form_submit', leadSource: 'contact_form' })
    expect(fbq).not.toHaveBeenCalled()
    trackConversion({ event: 'booking_confirmed', leadSource: 'booking_deposit', metaLead: true })
    expect(fbq).toHaveBeenCalledWith('track', 'Lead')
  })
})

describe('hasStripeCheckoutSession', () => {
  it('accepts live and test Stripe Checkout session ids', () => {
    expect(hasStripeCheckoutSession('?session_id=cs_live_a1B2c3D4')).toBe(true)
    expect(hasStripeCheckoutSession('?session_id=cs_test_a1B2c3D4&x=1')).toBe(true)
  })

  it('rejects a bare success URL, as bots and crawlers open it', () => {
    expect(hasStripeCheckoutSession('')).toBe(false)
    expect(hasStripeCheckoutSession('?utm_source=x')).toBe(false)
  })

  it('rejects junk and the unfilled Stripe template', () => {
    expect(hasStripeCheckoutSession('?session_id=')).toBe(false)
    expect(hasStripeCheckoutSession('?session_id=abc')).toBe(false)
    expect(hasStripeCheckoutSession('?session_id=cs_live_')).toBe(false)
    expect(hasStripeCheckoutSession('?session_id={CHECKOUT_SESSION_ID}')).toBe(false)
    expect(hasStripeCheckoutSession('?session_id=%7BCHECKOUT_SESSION_ID%7D')).toBe(false)
  })
})

describe('claimConversionOnce', () => {
  function memoryStorage() {
    const data = new Map<string, string>()
    return {
      getItem: (k: string) => data.get(k) ?? null,
      setItem: (k: string, v: string) => void data.set(k, v),
    }
  }

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('claims a conversion the first time and refuses it on reload', () => {
    vi.stubGlobal('window', { sessionStorage: memoryStorage() })
    expect(claimConversionOnce('estimate_sent', '')).toBe(true)
    expect(claimConversionOnce('estimate_sent', '')).toBe(false)
  })

  it('keeps different events independent', () => {
    vi.stubGlobal('window', { sessionStorage: memoryStorage() })
    expect(claimConversionOnce('estimate_sent', '')).toBe(true)
    expect(claimConversionOnce('booking_confirmed', '')).toBe(true)
  })

  it('counts each Stripe checkout session once', () => {
    vi.stubGlobal('window', { sessionStorage: memoryStorage() })
    expect(claimConversionOnce('booking_confirmed', '?session_id=cs_a')).toBe(true)
    expect(claimConversionOnce('booking_confirmed', '?session_id=cs_a')).toBe(false)
    expect(claimConversionOnce('booking_confirmed', '?session_id=cs_b')).toBe(true)
  })

  it('fails open when sessionStorage is unavailable', () => {
    const blocked = {}
    Object.defineProperty(blocked, 'sessionStorage', {
      get() {
        throw new Error('SecurityError')
      },
    })
    vi.stubGlobal('window', blocked)
    expect(claimConversionOnce('estimate_sent', '')).toBe(true)
    expect(claimConversionOnce('estimate_sent', '')).toBe(true)
  })
})

describe('form-submit marker (markConversionPending / consumePendingConversion)', () => {
  function memoryStorage() {
    const data = new Map<string, string>()
    return {
      getItem: (k: string) => data.get(k) ?? null,
      setItem: (k: string, v: string) => void data.set(k, v),
      removeItem: (k: string) => void data.delete(k),
    }
  }

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('refuses a direct visit with no marker, as bots and crawlers make', () => {
    vi.stubGlobal('window', { sessionStorage: memoryStorage() })
    expect(consumePendingConversion('estimate_sent')).toBe(false)
  })

  it('accepts a marker set by the form, once', () => {
    vi.stubGlobal('window', { sessionStorage: memoryStorage() })
    markConversionPending('estimate_sent', 1_000)
    expect(consumePendingConversion('estimate_sent', 2_000)).toBe(true)
    expect(consumePendingConversion('estimate_sent', 3_000)).toBe(false)
  })

  it('keeps events independent', () => {
    vi.stubGlobal('window', { sessionStorage: memoryStorage() })
    markConversionPending('contact_form_submit', 1_000)
    expect(consumePendingConversion('estimate_sent', 2_000)).toBe(false)
    expect(consumePendingConversion('contact_form_submit', 2_000)).toBe(true)
  })

  it('refuses a stale or future marker', () => {
    vi.stubGlobal('window', { sessionStorage: memoryStorage() })
    markConversionPending('estimate_sent', 0)
    expect(consumePendingConversion('estimate_sent', PENDING_CONVERSION_TTL_MS + 1)).toBe(false)
    markConversionPending('estimate_sent', 5_000)
    expect(consumePendingConversion('estimate_sent', 1_000)).toBe(false)
  })

  it('fails closed when sessionStorage is unavailable', () => {
    const blocked = {}
    Object.defineProperty(blocked, 'sessionStorage', {
      get() {
        throw new Error('SecurityError')
      },
    })
    vi.stubGlobal('window', blocked)
    markConversionPending('estimate_sent')
    expect(consumePendingConversion('estimate_sent')).toBe(false)
  })
})
