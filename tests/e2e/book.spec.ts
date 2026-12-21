import { expect, test } from '@playwright/test'
import { checkA11y } from './axe'

// CI has none of GOOGLE_MAPS_API_KEY / calendar / stripe env vars set, so
// features.maps/calendar/stripe are all false — this exercises the
// graceful-degradation contract every integration must satisfy.
test('book page renders the wizard shell and stays accessible with no integrations configured', async ({
  page,
}) => {
  await page.goto('/book')
  await expect(page.locator('#main h1')).toBeVisible()
  await expect(page.getByLabel(/fecha del evento|event date/i)).toBeVisible()
  await checkA11y(page)
})

test('book page sells before the form: hero, guarantee, talk options, and FAQ', async ({ page }) => {
  await page.goto('/en/book')
  await expect(page.locator('#main h1')).toHaveText(/see your price in 60 seconds/i)
  await expect(page.getByText(/hire mariachi el cuis, get mariachi el cuis\. no subs\./i)).toBeVisible()
  await expect(page.getByRole('heading', { name: /our guarantee/i })).toBeVisible()
  await expect(page.getByRole('link', { name: /sayra/i })).toHaveAttribute('href', '/en/about/sayra')

  const whatsapp = page.locator('[data-track-location="book_talk"] a[href*="wa.me"]')
  await expect(whatsapp).toHaveAttribute('href', /text=Hi%2C%20I'd%20like%20a%20mariachi%20quote/)
  await expect(page.locator('[data-track-location="book_talk"] a[href^="tel:"]')).toBeVisible()

  await page.getByText(/can i change the date\?/i).click()
  await expect(page.getByText(/may carry an extra charge/i)).toBeVisible()

  const jsonLd = await page.locator('script[type="application/ld+json"]').allTextContents()
  const faq = jsonLd.map((s) => JSON.parse(s)).find((d) => d['@type'] === 'FAQPage')
  expect(faq.mainEntity.map((q: { name: string }) => q.name)).toContain('Is the price final?')
})

test('the first form field is on the first screen of a phone', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 664 })
  await page.goto('/book')
  // The fixed bottom tab bar covers the bottom of the screen.
  const bar = await page.getByRole('navigation', { name: 'Bottom' }).boundingBox()
  const box = await page.getByLabel(/fecha del evento/i).boundingBox()
  expect(box!.y + box!.height).toBeLessThan(bar!.y)
  await checkA11y(page)
})

test('the talk buttons fire whatsapp_click and phone_click', async ({ page, context }) => {
  await context.route(/wa\.me/, (route) => route.abort())
  await page.goto('/en/book')
  await page.evaluate(() => {
    ;(window as unknown as { __events: unknown[] }).__events = []
    window.gtag = (...args: unknown[]) => (window as unknown as { __events: unknown[] }).__events.push(args)
  })
  const talk = page.locator('[data-track-location="book_talk"]')
  await talk.locator('a[href^="tel:"]').evaluate((a) =>
    a.addEventListener('click', (e) => e.preventDefault()),
  )
  await talk.locator('a[href^="tel:"]').click()
  await talk.locator('a[href*="wa.me"]').evaluate((a) =>
    a.addEventListener('click', (e) => e.preventDefault()),
  )
  await talk.locator('a[href*="wa.me"]').click()
  const events = await page.evaluate(() => (window as unknown as { __events: unknown[][] }).__events)
  expect(events).toContainEqual(['event', 'phone_click', { link_location: 'book_talk' }])
  expect(events).toContainEqual(['event', 'whatsapp_click', { link_location: 'book_talk' }])
})

test('touching the form sends booking_form_start once', async ({ page }) => {
  await page.goto('/en/book')
  await page.evaluate(() => {
    ;(window as unknown as { __events: unknown[] }).__events = []
    window.gtag = (...args: unknown[]) => (window as unknown as { __events: unknown[] }).__events.push(args)
  })
  await page.getByLabel(/event date/i).focus()
  await page.getByLabel(/event address/i).focus()
  const events = await page.evaluate(() => (window as unknown as { __events: unknown[][] }).__events)
  expect(events.filter((e) => e[1] === 'booking_form_start')).toHaveLength(1)
})

// With no Maps key (as in CI) the address lookup answers not_configured, the
// same answer it gives when Google refuses the key in production (billing off,
// quota hit). Customers must get a way to book instead of "no matching addresses".
for (const { path, message, call, notFound } of [
  { path: '/en/book', message: /can't price your event online right now/i, call: /call now/i, notFound: /no matching addresses/i },
  { path: '/book', message: /no podemos calcular el precio en línea/i, call: /llamar ahora/i, notFound: /no encontramos direcciones/i },
]) {
  test(`${path}: address lookup outage offers call and WhatsApp instead of "no matching addresses"`, async ({ page }) => {
    await page.goto(path)
    await page.getByLabel(/event address|dirección del evento/i).fill('200 N Spring St, Los Angeles')
    const alert = page.getByRole('alert').filter({ hasText: message })
    await expect(alert).toBeVisible()
    await expect(alert.getByRole('link', { name: call })).toHaveAttribute('href', 'tel:+16269220091')
    await expect(alert.getByRole('link', { name: /whatsapp/i })).toHaveAttribute('href', /^https:\/\/wa\.me\/16269220091/)
    await expect(page.getByText(notFound)).toHaveCount(0)
  })
}

test('phone-only contact shows a Call Now link and no estimate form', async ({ page }) => {
  await page.goto('/en/book')
  await page.getByLabel(/i only have a phone/i).check()
  // Without a Maps key (CI) the lookup-outage alert has its own Call Now link;
  // this one is the phone-only contact link, outside that alert.
  await expect(page.getByRole('link', { name: /call now/i })).toHaveCount(2)
  await expect(page.getByRole('alert').getByRole('link', { name: /call now/i })).toHaveCount(1)
  await expect(page.getByRole('link', { name: /call now/i }).last()).toBeVisible()
  await expect(page.getByRole('button', { name: /email me this estimate/i })).toHaveCount(0)
})

test('email contact shows the estimate button', async ({ page }) => {
  await page.goto('/en/book')
  await page.getByLabel(/^email$/i).fill('customer@example.com')
  await expect(page.getByRole('button', { name: /email me this estimate/i })).toBeVisible()
})

test('saturday peak uses restricted times and enforces hourly two-hour minimum', async ({ page }) => {
  await page.goto('/en/book')
  await page.getByLabel(/event date/i).fill('2026-09-19')
  const startTime = page.getByLabel(/start time/i)
  await expect(startTime.locator('option[value="17:01"]')).toHaveCount(0)
  await startTime.selectOption('17:30')
  await expect(startTime).toHaveValue('17:30')
  await expect(page.getByLabel(/7-songs package/i)).toHaveCount(0)
  await expect(page.getByLabel(/hourly/i)).toBeChecked()
  await expect(page.getByLabel(/duration/i)).toHaveValue('2')
  await expect(page.getByLabel(/duration/i)).toHaveAttribute('min', '2')

  await page.getByLabel(/duration/i).fill('')
  await expect(page.getByLabel(/duration/i)).toHaveValue('')
  await page.getByLabel(/duration/i).fill('3')
  await expect(page.getByLabel(/duration/i)).toHaveValue('3')
})

test('booking success page renders a thank-you message', async ({ page }) => {
  await page.goto('/en/book/success?session_id=cs_test_123')
  await expect(page.locator('#main h1')).toBeVisible()
  await checkA11y(page)
})

// The agreement step renders only when a bookable quote is shown, which requires
// Google Maps geocoding — absent in CI. This spec runs only when maps + stripe
// are configured (local dev / integration runs).
test('agreement section gates the reserve button until signed', async ({ page }) => {
  test.skip(
    !process.env.GOOGLE_MAPS_API_KEY || !process.env.STRIPE_SECRET_KEY,
    'requires Google Maps + Stripe to reach a bookable quote',
  )
  await page.goto('/en/book')
  await page.getByLabel(/event date/i).fill('2026-10-05')
  await page.getByLabel(/start time/i).fill('18:00')
  await page.getByLabel(/hourly/i).check()
  await page.getByLabel(/event address/i).fill('123 Main St, Los Angeles, CA 90011')
  const suggestion = page.getByRole('option').first()
  await expect(suggestion).toBeVisible({ timeout: 15_000 })
  await suggestion.click()

  const agreement = page.getByText(/performance agreement/i).first()
  await expect(agreement).toBeVisible({ timeout: 15_000 })

  await page.getByLabel(/^email$/i).fill('customer@example.com')
  await page.getByLabel(/name/i).fill('Test Customer')
  await page.getByLabel(/phone/i).fill('6265551234')

  const reserve = page.getByRole('button', { name: /reserve — pay/i })
  await expect(reserve).toBeDisabled()

  await page.getByLabel(/i have read and agree/i).check()
  await expect(reserve).toBeDisabled()

  await page.getByLabel(/legal signature/i).fill('Test Customer')
  await expect(reserve).toBeEnabled()
})

for (const [path, label, play] of [
  ['/book', 'Míranos en vivo', /^Reproducir:/],
  ['/en/book', 'Watch us perform', /^Play:/],
] as const) {
  test(`${path} shows the top 2 performances after the form, no iframe before click`, async ({
    page,
    request,
  }) => {
    expect(await (await request.get(path)).text()).not.toContain('youtube-nocookie.com/embed')
    await page.goto(path)
    const list = page.getByRole('list', { name: label })
    await expect(list.getByRole('button', { name: play })).toHaveCount(2)
    // Ranked by watch time (snapshot 2026-12-20): Cruz de Olvido, then Amor Eterno.
    await expect(list.locator('img[src*="i.ytimg.com/vi/h_rePtqVaW8"]')).toHaveCount(1)
    await expect(list.locator('img[src*="i.ytimg.com/vi/rJC-2ytGOxk"]')).toHaveCount(1)
    // The form comes first in DOM order, so phones (one column) see it before the videos.
    const formFirst = await page.evaluate((l) => {
      const dateField = document.querySelector('#main input[type="date"], #main [name="eventDate"]')
      const vids = document.querySelector(`[aria-label="${l}"]`)
      if (!dateField || !vids) return null
      return Boolean(dateField.compareDocumentPosition(vids) & Node.DOCUMENT_POSITION_FOLLOWING)
    }, label)
    expect(formFirst).toBe(true)
  })
}

test('clicking a /book video sends a GA4 video_play with placement book', async ({ page }) => {
  await page.goto('/en/book')
  await page.getByRole('list', { name: 'Watch us perform' }).getByRole('button').first().click()
  const sent = await page.evaluate(() =>
    (window.dataLayer ?? []).some((a) => {
      const args = a as { 0?: unknown; 1?: unknown; 2?: { placement?: string } }
      return args[0] === 'event' && args[1] === 'video_play' && args[2]?.placement === 'book'
    }),
  )
  expect(sent).toBe(true)
})
