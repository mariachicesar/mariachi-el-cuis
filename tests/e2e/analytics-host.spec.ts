import { expect, test } from '@playwright/test'

// Test runs and local builds used to load GA4, GTM (and through it the Meta
// Pixel) and report to the live properties: every e2e run's visit to
// /book/success sent booking_confirmed + generate_lead (Dec 2026: 29 fake
// bookings from localhost). Trackers must load only on mariachielcuis.com.
const TRACKER_HOSTS = /googletagmanager\.com|google-analytics\.com|connect\.facebook\.net|facebook\.com\/tr|clarity\.ms/

for (const path of ['/', '/en/book', '/en/book/success?session_id=cs_test_123']) {
  test(`${path} on localhost sends nothing to GA4, GTM, Meta or Clarity`, async ({ page }) => {
    const trackerRequests: string[] = []
    page.on('request', (request) => {
      if (TRACKER_HOSTS.test(request.url())) trackerRequests.push(request.url())
    })

    await page.goto(path)
    await page.waitForLoadState('networkidle')

    expect(trackerRequests).toEqual([])
    expect(await page.evaluate(() => 'google_tag_manager' in window)).toBe(false)
  })
}
