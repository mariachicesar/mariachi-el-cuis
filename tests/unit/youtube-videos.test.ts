// tests/unit/youtube-videos.test.ts
import { expect, test } from 'vitest'
import {
  YOUTUBE_PERFORMANCES,
  YOUTUBE_SHORTS,
  newestFirst,
  type YoutubeVideo,
} from '@/lib/data/youtube-videos'
import { youtubeVideoObject } from '@/lib/seo/jsonld'

const ALL: YoutubeVideo[] = [...YOUTUBE_PERFORMANCES, ...YOUTUBE_SHORTS]

// Private Reel drafts (oEmbed 403) and the long rehearsal take must never be listed.
const EXCLUDED = [
  'IK-a3aCixxc',
  'Rs5OLiGaxHA',
  'fKjqRhYtTvE',
  'OhjY5Y6UlZk',
  'PAeUnysfg-0',
  'EffDVJbP8WU',
  '_u9zF5KaBio',
]

test('youtube lists have the approved sizes', () => {
  expect(YOUTUBE_PERFORMANCES).toHaveLength(6)
  expect(YOUTUBE_SHORTS).toHaveLength(12)
})

test('youtube ids are well-formed, unique, and exclude drafts', () => {
  const ids = ALL.map((v) => v.youtubeId)
  for (const id of ids) expect(id).toMatch(/^[A-Za-z0-9_-]{11}$/)
  expect(new Set(ids).size).toBe(ids.length)
  for (const bad of EXCLUDED) expect(ids).not.toContain(bad)
})

test('uploadDate is a full UTC timestamp and duration is ISO 8601', () => {
  for (const v of ALL) {
    expect(v.uploadDate).toMatch(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}Z$/)
    expect(Number.isNaN(Date.parse(v.uploadDate))).toBe(false)
    expect(v.duration).toMatch(/^PT(\d+M)?(\d+S)?$/)
  }
})

test('every listed video was already public when selected (2026-11-27)', () => {
  const selected = Date.parse('2026-11-27T00:00:00Z')
  for (const v of ALL) expect(Date.parse(v.uploadDate)).toBeLessThan(selected)
})

test('lists keep the approved most-viewed order', () => {
  expect(YOUTUBE_PERFORMANCES.map((v) => v.youtubeId)).toEqual([
    'rJC-2ytGOxk',
    'h_rePtqVaW8',
    'HwTO785mxsM',
    'Vta_d3326Y4',
    '7B-O0NZEAsU',
    'hG_jpUssMl8',
  ])
  expect(YOUTUBE_SHORTS[0]!.youtubeId).toBe('Qp-NVJrSfaU')
  expect(YOUTUBE_SHORTS.at(-1)!.youtubeId).toBe('xe778t0Nem4')
})

test('display titles are clean (no raw YouTube suffixes, typos, or emoji)', () => {
  for (const v of ALL) {
    for (const t of Object.values(v.title)) {
      expect(t).not.toMatch(/Mariachi El Cuis|[|#]|-\s*$|Nadien/)
      expect(t).not.toMatch(/\p{Extended_Pictographic}/u)
      expect(t.trim()).toBe(t)
    }
  }
})

test('newestFirst sorts by uploadDate descending and is stable', () => {
  const sorted = newestFirst(YOUTUBE_SHORTS)
  expect(sorted[0]!.youtubeId).toBe('xe778t0Nem4')
  expect(sorted.at(-1)!.youtubeId).toBe('pZVQx2de3lA')
  for (let i = 1; i < sorted.length; i++) {
    expect(sorted[i - 1]!.uploadDate >= sorted[i]!.uploadDate).toBe(true)
  }
  // Input is not mutated.
  const copy = [...YOUTUBE_SHORTS]
  newestFirst(copy)
  expect(copy[0]!.youtubeId).toBe('Qp-NVJrSfaU')
})

test('youtubeVideoObject points Google at the YouTube player and thumbnail', () => {
  const ld = youtubeVideoObject({
    youtubeId: 'rJC-2ytGOxk',
    name: 'Amor Eterno',
    description: 'Mariachi El Cuis en vivo.',
    uploadDate: '2026-11-06T18:20:31Z',
    duration: 'PT4M39S',
  }) as Record<string, unknown>
  expect(ld['@context']).toBe('https://schema.org')
  expect(ld['@type']).toBe('VideoObject')
  expect(ld.name).toBe('Amor Eterno')
  expect(ld.embedUrl).toBe('https://www.youtube.com/embed/rJC-2ytGOxk')
  expect(ld.url).toBe('https://www.youtube.com/watch?v=rJC-2ytGOxk')
  expect(ld.thumbnailUrl).toBe('https://i.ytimg.com/vi/rJC-2ytGOxk/hqdefault.jpg')
  expect(ld.uploadDate).toBe('2026-11-06T18:20:31Z')
  expect(ld.duration).toBe('PT4M39S')
  // We don't host the file, so no contentUrl.
  expect(ld).not.toHaveProperty('contentUrl')
  expect((ld.creator as Record<string, unknown>).name).toBe('Mariachi El Cuis')
})
