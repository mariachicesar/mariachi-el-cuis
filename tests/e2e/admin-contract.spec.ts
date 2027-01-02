import { expect, test } from '@playwright/test'

test.use({ httpCredentials: { username: 'e2e-admin', password: 'e2e-password' } })

test('View contract opens the PDF in a new tab and keeps the form filled in', async ({ page, context }) => {
  await page.goto('/admin')
  await page.getByLabel('Customer name', { exact: true }).fill('Test Customer')
  await page.getByLabel('Email', { exact: true }).fill('customer@example.com')
  await page.getByLabel('Phone', { exact: true }).fill('2135551234')
  await page.getByLabel('Event address').fill('123 Main St, Los Angeles, CA 90011')
  await page.getByLabel('Event date').fill('2027-06-12')
  await page.getByLabel('Start time').fill('15:00')
  await page.getByLabel('Duration (hours)').fill('2')
  await page.getByLabel('Price per hour ($)').fill('550')
  await page.getByLabel('Deposit amount ($)').fill('100')
  await page.getByLabel('Balance due ($)').fill('1000')
  await page.getByLabel(/Customer name for signature/).fill('Test Customer')
  await page.getByLabel('How did they find us?').selectOption('referral')

  const pdf = context.waitForEvent('response', (r) => r.url().endsWith('/admin/contract'))
  const newTab = context.waitForEvent('page')
  await page.getByRole('button', { name: /View contract/ }).click()
  await newTab
  const response = await pdf
  expect(response.status()).toBe(200)
  expect(response.headers()['content-type']).toBe('application/pdf')
  await expect(page.getByLabel('Customer name', { exact: true })).toHaveValue('Test Customer')
})

test('the contract route is locked without the admin login', async ({ playwright, baseURL }) => {
  const anonymous = await playwright.request.newContext({ baseURL, httpCredentials: undefined })
  const response = await anonymous.post('/admin/contract', { form: { name: 'x' } })
  expect(response.status()).toBe(401)
  await anonymous.dispose()
})
