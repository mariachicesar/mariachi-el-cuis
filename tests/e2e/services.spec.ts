// tests/e2e/services.spec.ts
import { FAQ } from '../../src/lib/data/faq'
import { expect, test } from '@playwright/test'
import { checkA11y } from './axe'

test('services page: pricing copy + schema + a11y', async ({ page }) => {
  await page.goto('/en/services')
  await expect(page.locator('#main h1')).toBeVisible()
  // Each figure legitimately appears twice: in the rules list and in the
  // at-a-glance rate table.
  await expect(page.getByText('$430').first()).toBeVisible()
  await expect(page.getByText('$550').first()).toBeVisible()
  await expect(page.getByText(/7 or more days/i).first()).toBeVisible()
  const types = await page.locator('script[type="application/ld+json"]').allTextContents()
  const parsed = types.map((t) => JSON.parse(t)['@type'])
  expect(parsed).toContain('Service')
  expect(parsed).toContain('FAQPage')
  expect(parsed).toContain('BreadcrumbList')
  // The FAQPage schema mirrors the three Q&A pairs rendered on the page.
  const servicesFaqLd = types.map((t) => JSON.parse(t)).find((o) => o['@type'] === 'FAQPage')
  expect(servicesFaqLd.mainEntity.length).toBe(3)
  await checkA11y(page)
})

test('faq page: full list + FAQPage schema + a11y', async ({ page }) => {
  await page.goto('/faq')
  await expect(page.locator('#main h1')).toBeVisible()
  // Every question in the FAQ data is in the schema (compared to the data, not
  // a fixed number, so adding a question doesn't break this test).
  const ld = await page.locator('script[type="application/ld+json"]').allTextContents()
  const faqLd = ld.map((t) => JSON.parse(t)).find((o) => o['@type'] === 'FAQPage')
  expect(faqLd.mainEntity.length).toBe(FAQ.length)
  await checkA11y(page)
})

test('services page: localized canonical + hreflang', async ({ page }) => {
  await page.goto('/en/services')
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
    'href',
    'https://mariachielcuis.com/en/services',
  )
  await expect(page.locator('link[hreflang="es"]')).toHaveAttribute(
    'href',
    'https://mariachielcuis.com/services',
  )
})

test('services page states the new deposit rule, not the old flat $100', async ({ page }) => {
  await page.goto('/en/services')
  await expect(page.getByText('$100', { exact: false })).toHaveCount(0)
  await expect(page.getByText('$50', { exact: false }).first()).toBeVisible()
})

test('services page lists the three sound & extras packages in each language', async ({ page }) => {
  await page.goto('/en/services')
  await expect(page.getByRole('heading', { name: /sound & extras packages/i })).toBeVisible()
  await expect(page.getByRole('heading', { name: /^package [123]$/i })).toHaveCount(3)
  await expect(page.getByText('+$70 extra')).toBeVisible()
  await expect(page.getByText('+$150 extra')).toBeVisible()
  await expect(page.getByRole('img', { name: /package 1 flyer/i })).toBeVisible()

  await page.goto('/services')
  await expect(page.getByRole('heading', { name: /paquetes de sonido y extras/i })).toBeVisible()
  await expect(page.getByRole('img', { name: /volante del paquete 3/i })).toBeVisible()
})
