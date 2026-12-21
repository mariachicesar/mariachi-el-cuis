import { expect, test } from '@playwright/test'
import { checkA11y } from './axe'

test('guides listing + an article render with Article schema', async ({ page }) => {
  await page.goto('/guides')
  await expect(page.locator('#main h1')).toBeVisible()
  await page.locator('a[href^="/guides/"]').first().click()
  await expect(page.locator('article')).toBeVisible()
  const ld = await page.locator('script[type="application/ld+json"]').allTextContents()
  expect(ld.map((t) => JSON.parse(t)['@type'])).toContain('Article')
  await checkA11y(page)
})

test('cost article states the real prices', async ({ page }) => {
  await page.goto('/en/guides/mariachi-cost-los-angeles')
  await expect(page.getByText('$430').first()).toBeVisible()
  await expect(page.getByText('$550').first()).toBeVisible()
})

for (const [path, label, min, play] of [
  ['/guides/mariachi-funeral-songs', 'Escucha estas canciones', 2, /^Reproducir:/],
  ['/en/guides/mariachi-funeral-songs', 'Hear these songs', 2, /^Play:/],
  ['/guides/best-mariachi-songs-by-occasion', 'Escucha estas canciones', 4, /^Reproducir:/],
  ['/en/guides/best-mariachi-songs-by-occasion', 'Hear these songs', 4, /^Play:/],
] as const) {
  test(`${path} embeds song videos click-to-play`, async ({ page, request }) => {
    expect(await (await request.get(path)).text()).not.toContain('youtube-nocookie.com/embed')
    await page.goto(path)
    const lists = page.getByRole('list', { name: label })
    expect(await lists.count()).toBeGreaterThanOrEqual(min)
    await expect(lists.first().getByRole('button', { name: play }).first()).toBeVisible()
    await checkA11y(page)
  })
}
