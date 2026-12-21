import { expect, test } from 'vitest'
import { readFileSync } from 'node:fs'
import { GUIDES, getGuide } from '@/lib/content/guides'
import { videoById } from '@/lib/data/youtube-videos'

test('7 guides, unique slugs, both locales titled', () => {
  expect(GUIDES.length).toBe(7)
  expect(new Set(GUIDES.map((g) => g.slug)).size).toBe(7)
  expect(GUIDES.map((g) => g.slug)).toEqual(
    expect.arrayContaining([
      'how-to-hire-a-mariachi-band',
      'mariachi-funeral-songs',
      'best-mariachi-songs-by-occasion',
    ]),
  )
  for (const g of GUIDES) {
    expect(g.title.es).not.toBe('')
    expect(g.title.en).not.toBe('')
    expect(g.datePublished).toMatch(/^\d{4}-\d{2}-\d{2}$/)
  }
})

test('getGuide', () => {
  expect(getGuide('how-booking-works')?.slug).toBe('how-booking-works')
  expect(getGuide('x')).toBeUndefined()
})

// Song-video blocks in the guides: every id must exist in the library, each block holds
// 1-4 videos, and a page never repeats a video (duplicate VideoObject JSON-LD).
const VIDEO_GUIDES = ['mariachi-funeral-songs', 'best-mariachi-songs-by-occasion'] as const

for (const slug of VIDEO_GUIDES) {
  for (const locale of ['es', 'en'] as const) {
    test(`${slug}.${locale} song videos exist, 1-4 per block, no repeats`, () => {
      const mdx = readFileSync(`src/content/guides/${slug}.${locale}.mdx`, 'utf8')
      const blocks = [...mdx.matchAll(/<SongVideos\s+ids=\{\[([^\]]*)\]\}\s+locale="(es|en)"\s*\/>/g)]
      expect(blocks.length).toBeGreaterThanOrEqual(2)
      const all: string[] = []
      for (const [, list, blockLocale] of blocks) {
        expect(blockLocale).toBe(locale)
        const ids = [...list!.matchAll(/'([A-Za-z0-9_-]{11})'/g)].map((m) => m[1]!)
        expect(ids.length).toBeGreaterThanOrEqual(1)
        expect(ids.length).toBeLessThanOrEqual(4)
        for (const id of ids) expect(() => videoById(id)).not.toThrow()
        all.push(...ids)
      }
      expect(new Set(all).size).toBe(all.length)
    })
  }
}

test('funeral guide no longer sends readers to /media for Un Puño de Tierra', () => {
  for (const locale of ['es', 'en'] as const) {
    const mdx = readFileSync(`src/content/guides/mariachi-funeral-songs.${locale}.mdx`, 'utf8')
    expect(mdx).not.toMatch(/\]\(\/(en\/)?media\)/)
  }
})
