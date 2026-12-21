import { expect, test } from '@playwright/test'
import { checkA11y } from './axe'

test('home: metadata, h1, json-ld, a11y', async ({ page }) => {
  await page.goto('/')
  await expect(page).toHaveTitle(/Mariachi El Cuis/)
  // Next.js normalizes the canonical URL and strips the root trailing slash
  // (next.config has no `trailingSlash: true`).
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
    'href',
    'https://mariachielcuis.com',
  )
  await expect(page.locator('link[hreflang="x-default"]')).toHaveCount(1)
  await expect(page.locator('link[hreflang="en"]')).toHaveAttribute(
    'href',
    'https://mariachielcuis.com/en',
  )
  await expect(page.locator('#main h1')).toContainText('Mariachi El Cuis')
  const ld = await page.locator('script[type="application/ld+json"]').first().textContent()
  expect(JSON.parse(ld!)['@type']).toContain('LocalBusiness')
  await checkA11y(page)
})

test('home hero shows the real group photo', async ({ page }) => {
  await page.goto('/')
  const hero = page.locator('section img[src*="mariachi-el-cuis-group"]')
  await expect(hero).toHaveCount(1)
})

test('home hero background video loops silently', async ({ page }) => {
  await page.goto('/')
  const video = page.locator('section video').first()
  await expect(video).toHaveAttribute('autoplay', '')
  await expect(video).toHaveAttribute('loop', '')
  await expect(video).toHaveAttribute('muted', '')
  await expect(video).toHaveAttribute('playsinline', '')
})

test('home links to key routes', async ({ page }) => {
  await page.goto('/')
  for (const p of ['/book', '/services', '/repertoire']) {
    await expect(page.locator(`a[href="${p}"]`).first()).toBeVisible()
  }
  await expect(page.locator('a[href^="/mariachi/"]').first()).toBeVisible()
})

test('home shows real Google reviews with a link to the source', async ({ page }) => {
  await page.goto('/')
  const reviews = page.locator('section', {
    has: page.getByRole('heading', { name: 'Lo que dicen nuestros clientes' }),
  })
  await expect(reviews.locator('figure')).toHaveCount(3)
  await expect(reviews.getByText(/en Google · \d+ reseñas/)).toBeVisible()
  await expect(reviews.getByRole('link', { name: 'Ver todas las reseñas en Google' })).toHaveAttribute(
    'href',
    /maps\.app\.goo\.gl/,
  )
  // Ratings copied from Google must not be marked up as our own structured data.
  const ld = await page.locator('script[type="application/ld+json"]').allTextContents()
  expect(ld.join('')).not.toContain('aggregateRating')
})

for (const [path, label, play] of [
  ['/', 'Míranos en vivo', /^Reproducir:/],
  ['/en', 'Watch us live', /^Play:/],
] as const) {
  test(`${path} features the top performance by watch time, click-to-play`, async ({
    page,
    request,
  }) => {
    expect(await (await request.get(path)).text()).not.toContain('youtube-nocookie.com/embed')
    await page.goto(path)
    const list = page.getByRole('list', { name: label })
    await expect(list.getByRole('button', { name: play })).toHaveCount(1)
    // Snapshot 2026-12-20: Cruz de Olvido (1,521 min watched in 90 days).
    await expect(list.locator('img[src*="i.ytimg.com/vi/h_rePtqVaW8"]')).toHaveCount(1)
    await expect(page.locator('#main img[src*="17anos_clip"]')).toHaveCount(0)
  })
}
