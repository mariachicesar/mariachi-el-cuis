import { expect, test } from '@playwright/test'

// The landing source (ad click, Facebook, Google) is remembered in the
// visitor's browser and sent with a /book booking, so the calendar event can
// record it for the marketing report.

test('an ad click on the home page is remembered and reaches the booking form', async ({ page }) => {
  await page.goto('/?gclid=TESTCLICK')
  await expect
    .poll(() => page.evaluate(() => localStorage.getItem('lead-source')))
    .toContain('google_ads')
  // Only the source word is stored, never the click id.
  expect(await page.evaluate(() => localStorage.getItem('lead-source'))).not.toContain('TESTCLICK')

  await page.goto('/book')
  await expect(page.locator('input[name="leadSource"]').first()).toHaveValue('google_ads')
})

test('a direct visitor is recorded as other', async ({ page }) => {
  await page.goto('/book')
  await expect(page.locator('input[name="leadSource"]').first()).toHaveValue('other')
})
