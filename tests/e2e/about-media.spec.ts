// tests/e2e/about-media.spec.ts
import { expect, test } from '@playwright/test'
import { checkA11y } from './axe'

for (const path of ['/about', '/media', '/en/about', '/en/media']) {
  test(`${path} renders + a11y`, async ({ page }) => {
    await page.goto(path)
    await expect(page.locator('#main h1')).toBeVisible()
    await checkA11y(page)
  })
}

test('media page ships no youtube iframe before interaction', async ({ request }) => {
  const html = await (await request.get('/media')).text()
  expect(html).not.toContain('youtube-nocookie.com/embed')
})

test('media page lists 12 direct video clips with posters, no <video> before interaction', async ({
  page,
}) => {
  await page.goto('/media')
  const clips = page.getByRole('list', { name: 'Presentaciones en vivo' })
  const items = clips.getByRole('listitem')
  await expect(items).toHaveCount(12)
  // Posters are plain <img> thumbnails; the real <video> only mounts on click.
  await expect(page.locator('#main video')).toHaveCount(0)
  await expect(clips.getByRole('button', { name: /toma 1|take 1/i })).toBeVisible()
  await expect(clips.getByRole('button', { name: /toma 2|take 2/i })).toBeVisible()
  await expect(clips.getByRole('button', { name: /ay amigo/i })).toBeVisible()
  await expect(clips.getByRole('button', { name: /sihualteco/i })).toBeVisible()
  await expect(clips.getByRole('button', { name: /guanajuato/i })).toBeVisible()
  await expect(clips.getByRole('button', { name: /una pura/i })).toBeVisible()
  await expect(clips.getByRole('button', { name: /17 años/i })).toBeVisible()
})

test('media page shows a visible title per clip, newest first', async ({ page }) => {
  await page.goto('/media')
  const titles = page.getByRole('list', { name: 'Presentaciones en vivo' }).locator('li h3')
  await expect(titles).toHaveCount(12)
  await expect(titles.first()).toHaveText('Música para Bailar')
  await expect(titles.last()).toHaveText('Sihualteco')
})

test('media page lists YouTube full songs then Shorts above the clips, newest first', async ({
  page,
}) => {
  await page.goto('/media')
  const headings = page.locator('#main h2')
  await expect(headings.nth(0)).toHaveText('Canciones completas')
  await expect(headings.nth(1)).toHaveText('Shorts')
  await expect(headings.nth(2)).toHaveText('Presentaciones en vivo')

  const songs = page.getByRole('list', { name: 'Canciones completas' }).locator('li h3')
  await expect(songs).toHaveCount(9)
  await expect(songs.first()).toHaveText('Cuando al Panteón (Cruz de Madera)')
  await expect(songs.last()).toHaveText('Hasta Donde Te Quiero')

  const shorts = page.getByRole('list', { name: 'Shorts' }).locator('li h3')
  await expect(shorts).toHaveCount(12)
  await expect(shorts.first()).toHaveText('La Diferencia')
  await expect(shorts.last()).toHaveText('El Sinaloense')

  // Facades only: YouTube thumbnails, no player iframe until a click.
  await expect(page.locator('#main iframe')).toHaveCount(0)
  await expect(page.locator('#main img[src*="i.ytimg.com/vi/rJC-2ytGOxk/"]')).toHaveCount(1)
})

test('media page: clicking a YouTube facade mounts the nocookie player', async ({ page }) => {
  await page.goto('/media')
  await page
    .getByRole('list', { name: 'Canciones completas' })
    .getByRole('button', { name: /amor eterno/i })
    .click()
  await expect(page.locator('#main iframe')).toHaveAttribute(
    'src',
    'https://www.youtube-nocookie.com/embed/rJC-2ytGOxk?autoplay=1',
  )
})

test('media page emits VideoObject JSON-LD for every video', async ({ page }) => {
  for (const path of ['/media', '/en/media']) {
    await page.goto(path)
    const ld = await page.locator('script[type="application/ld+json"]').allTextContents()
    const videos = ld
      .map((t) => JSON.parse(t) as Record<string, string>)
      .filter((d) => d['@type'] === 'VideoObject')
    // 9 full songs + 12 Shorts + 12 S3 clips.
    expect(videos).toHaveLength(33)
    const yt = videos.filter((d) => d.embedUrl?.startsWith('https://www.youtube.com/embed/'))
    expect(yt).toHaveLength(21)
    const laDiferencia = yt.find((d) => d.embedUrl!.endsWith('/Nrl5J8PWI1E'))!
    expect(laDiferencia.uploadDate).toBe('2026-12-12T18:00:00Z')
    expect(laDiferencia.duration).toBe('PT1M38S')
  }
})

test('about page shows the group photo and featured reel facade', async ({ page }) => {
  await page.goto('/en/about')
  await expect(page.getByRole('img', { name: /five musicians/i })).toBeVisible()
  await expect(page.getByRole('button', { name: /hablando claro/i })).toBeVisible()
  await expect(page.locator('#main video')).toHaveCount(0)
})

test('media page: clicking a poster mounts a native video element', async ({ page }) => {
  await page.goto('/media')
  await page.getByRole('button', { name: /sihualteco/i }).click()
  await expect(page.locator('#main video')).toHaveCount(1)
})
