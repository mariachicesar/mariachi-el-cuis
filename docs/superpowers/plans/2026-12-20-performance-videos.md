# Performance Videos on Decision Pages Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Show the band's most-watched performances (ranked by YouTube watch time) on `/book`, home, the funeral and songs-by-occasion guides and `/media`, and track every video play in GA4.

**Architecture:** One master list of public YouTube videos in `src/lib/data/youtube-videos.ts` carries a watch-time snapshot, occasion tags and a unique bilingual description per video. Pages pick from it with small helpers and render through one shared `YoutubeVideoList` component (facade + VideoObject JSON-LD). `VideoFacade` fires a GA4-only `video_play` event on first click.

**Tech Stack:** Next.js 16.3 App Router (read `node_modules/next/dist/docs/` before touching routing/MDX), React 19, MDX guides, Vitest (`tests/unit`), Playwright (`tests/e2e`).

**Spec:** `docs/superpowers/specs/2026-12-20-performance-videos-design.md`

## Global Constraints

- Bilingual: every new visible string has `es` and `en`.
- No iframe before click: keep `VideoFacade` / `youtube-nocookie.com`; raw HTML of every touched page must not contain `youtube-nocookie.com/embed`.
- VideoObject JSON-LD only via `youtubeVideoObject`, with a **unique** name + description per video.
- Only list a video that is public (oEmbed `https://www.youtube.com/oembed?url=https://www.youtube.com/watch?v=<id>&format=json` returns 200).
- No copy promising "the same musicians as in the videos" or any guarantee other than no subs.
- `video_play` is GA4-only: never pushed to GTM `dataLayer` as `{event}`, never a key event, never imported into Google Ads.
- **`/media` (Task 6) and the guides (Task 5) ship only after the 2026-12-25 reads for change-log batches 1 and 2 are recorded in `docs/seo/change-log.md`.**
- Every shipped page change gets a row in `docs/seo/change-log.md` (same columns as existing rows; check date = ship + 28 days).

## Review Focus

1. A listed video later goes private or is deleted → facade shows a dead thumbnail. Expected: the monthly runbook oEmbed-checks every listed ID; unit test pins every library video's `uploadDate` ≤ `RANKED_AT` (Task 1).
2. Visitor clicks the same video twice, or several videos → one `video_play` per video per page load, separate events for different videos (Task 2 test).
3. A guide's MDX names an ID that isn't in the library (typo, removed video) → build/test fails loudly, not an empty box (Task 5 test).
4. On a phone, `/book` shows the booking form before the videos (Task 3 e2e DOM-order test).
5. Two videos tie on watch minutes → ranking is stable (keeps library order) so the page doesn't reshuffle between builds (Task 1 test).

---

### Task 1: Video library with watch-time snapshot + refresh runbook

**Files:**
- Modify: `src/lib/data/youtube-videos.ts`
- Modify: `tests/unit/youtube-videos.test.ts`
- Create: `docs/seo/video-refresh.md`

**Interfaces:**
- Produces:
  ```ts
  export type VideoKind = 'performance' | 'short'
  export type Occasion = 'funeral' | 'wedding' | 'serenata' | 'party' | 'holiday' | 'religious'
  export type YoutubeVideo = {
    youtubeId: string
    uploadDate: string            // public go-live, UTC 'YYYY-MM-DDTHH:MM:SSZ'
    duration: string              // ISO 8601 'PT#M#S'
    kind: VideoKind
    title: Record<Locale, string>
    description: Record<Locale, string> // unique per video: song, occasion, Mariachi El Cuis, Los Angeles
    watchMinutes90d: number
    avgViewSeconds: number
    occasions: Occasion[]
  }
  export const RANKED_AT: string  // date of the YouTube pull, 'YYYY-MM-DD'
  export const YOUTUBE_LIBRARY: YoutubeVideo[]
  export function topByWatchTime(list: readonly YoutubeVideo[], n: number, kind?: VideoKind): YoutubeVideo[]
  export function videoById(id: string): YoutubeVideo   // throws Error(`Unknown YouTube video: ${id}`)
  export function byOccasion(list: readonly YoutubeVideo[], occasion: Occasion): YoutubeVideo[]
  // unchanged for /media until Task 6:
  export const YOUTUBE_PERFORMANCES: YoutubeVideo[]  // = the current 6 IDs, current order, via videoById
  export const YOUTUBE_SHORTS: YoutubeVideo[]        // = the current 12 IDs, current order, via videoById
  export function newestFirst<T extends { uploadDate: string }>(items: readonly T[]): T[]
  ```

- [ ] **Step 1: Pull the data.** Run ads-mcp `youtube_get_analytics` (`business_key: el-cuis`, `date_range: LAST_90_DAYS`, `dimension: video`) and `youtube_get_recent_videos` (`limit: 50`). Save raw output to `seo-data/youtube-<date>.md` if that folder exists, else the scratchpad. oEmbed-check every candidate ID; drop any non-200. Look up titles for `Z0UKOEgPNq0`, `-zm7nrmW6Yo`, `wq6vJlvywVs`, `zUOAkX74h6M`, `_QcWcik8MQo`, `uG7Ewj4gYG4` via oEmbed. Keep the existing `EXCLUDED` IDs out.

- [ ] **Step 2: Write failing tests** in `tests/unit/youtube-videos.test.ts` (replace the old size/order/2026-11-27 tests; keep the id-format, unique, excluded, timestamp/duration tests but run them over `YOUTUBE_LIBRARY`):

```ts
test('every library video was public by RANKED_AT', () => {
  const ranked = Date.parse(`${RANKED_AT}T23:59:59Z`)
  for (const v of YOUTUBE_LIBRARY) expect(Date.parse(v.uploadDate)).toBeLessThanOrEqual(ranked)
})
test('descriptions are unique per video and per locale', () => {
  for (const loc of ['es', 'en'] as const) {
    const d = YOUTUBE_LIBRARY.map((v) => v.description[loc])
    expect(new Set(d).size).toBe(d.length)
    for (const s of d) expect(s.length).toBeGreaterThan(20)
  }
})
test('topByWatchTime sorts by minutes desc, filters kind, is stable on ties', () => {
  const a = { ...YOUTUBE_LIBRARY[0]!, youtubeId: 'aaaaaaaaaaa', watchMinutes90d: 10, kind: 'performance' as const }
  const b = { ...a, youtubeId: 'bbbbbbbbbbb', watchMinutes90d: 50 }
  const c = { ...a, youtubeId: 'ccccccccccc', watchMinutes90d: 10 }
  const s = { ...a, youtubeId: 'sssssssssss', watchMinutes90d: 99, kind: 'short' as const }
  expect(topByWatchTime([a, b, c, s], 3, 'performance').map((v) => v.youtubeId))
    .toEqual(['bbbbbbbbbbb', 'aaaaaaaaaaa', 'ccccccccccc'])
  expect(topByWatchTime([a, b, c, s], 1)[0]!.youtubeId).toBe('sssssssssss')
})
test('videoById throws on unknown ids', () => {
  expect(() => videoById('nope0000000')).toThrow('Unknown YouTube video: nope0000000')
})
test('top performances reflect the pulled snapshot', () => {
  // From the Step 1 pull; on 2026-12-20 these were h_rePtqVaW8 (1,521 min) then rJC-2ytGOxk (1,380).
  expect(topByWatchTime(YOUTUBE_LIBRARY, 2, 'performance').map((v) => v.youtubeId))
    .toEqual([/* top 2 IDs from Step 1 */])
})
test('/media lists are unchanged until Task 6', () => {
  expect(YOUTUBE_PERFORMANCES.map((v) => v.youtubeId)).toEqual(
    ['rJC-2ytGOxk', 'h_rePtqVaW8', 'HwTO785mxsM', 'Vta_d3326Y4', '7B-O0NZEAsU', 'hG_jpUssMl8'])
  expect(YOUTUBE_SHORTS).toHaveLength(12)
  expect(YOUTUBE_SHORTS[0]!.youtubeId).toBe('Qp-NVJrSfaU')
  expect(YOUTUBE_SHORTS.at(-1)!.youtubeId).toBe('xe778t0Nem4')
})
```
Also keep the existing `youtubeVideoObject` test working against a library item.

- [ ] **Step 3: Run** `npx vitest run tests/unit/youtube-videos.test.ts` → FAIL (missing exports).

- [ ] **Step 4: Implement** the Interfaces in `src/lib/data/youtube-videos.ts`. `kind`: `short` if duration < 61 s and vertical, else `performance` (the 6 current full songs + the 2026-11-30 long uploads are `performance`). `topByWatchTime` copies then sorts with `b.watchMinutes90d - a.watchMinutes90d` (Array sort is stable). Videos absent from the analytics rows get `watchMinutes90d: 0`. Tag `occasions` from the YouTube title wording (🕊️/despedir/partió → funeral; boda → wedding; serenata/díselo/dedicar → serenata; fiesta/bailar/zapatear → party; posadas/Nochebuena/fin de año → holiday; Guadalupana/Virgen → religious). Update the header comment (source = pull date, ranking = watch minutes over 90 days).

- [ ] **Step 5: Run** `npx vitest run tests/unit/youtube-videos.test.ts` and `npm run typecheck` → PASS.

- [ ] **Step 6: Write `docs/seo/video-refresh.md`**: monthly steps = Step 1 above → update snapshot fields + `RANKED_AT` + new public videos → `npm test` → glance at GA4 `video_play` and bookings → change-log row. Include the one-time owner action: in GA4 Admin → Custom definitions, register event-scoped dimensions `video_id`, `placement`.

- [ ] **Step 7: Commit** `feat(media): video library ranked by YouTube watch time`.

---

### Task 2: GA4 `video_play` tracking in `VideoFacade`

**Files:**
- Create: `src/lib/video-tracking.ts`
- Modify: `src/components/media/video-facade.tsx`
- Test: `tests/unit/video-tracking.test.ts`

**Interfaces:**
- Produces:
  ```ts
  export type VideoPlacement = 'book' | 'home' | 'guide' | 'media' | 'about' | 'other'
  export function trackVideoPlay(p: { videoId: string; title: string; placement: VideoPlacement }): void
  export function resetVideoTracking(): void // test-only
  ```
  `VideoFacade` gains optional prop `placement?: VideoPlacement` (default `'other'`). Tracking id = `youtubeId`, else the `src` file name without extension (e.g. `17anos_clip`).

- [ ] **Step 1: Failing tests** (mirror `tests/unit/booking-funnel.test.ts` setup: stub `window` with `gtag`, `dataLayer`, `location.pathname = '/en/book'`):

```ts
it('sends video_play to GA4 with id, title, placement and path', () => {
  trackVideoPlay({ videoId: 'h_rePtqVaW8', title: 'Cruz de Olvido', placement: 'book' })
  expect(gtag).toHaveBeenCalledWith('event', 'video_play', {
    video_id: 'h_rePtqVaW8', video_title: 'Cruz de Olvido', placement: 'book', page_path: '/en/book',
  })
})
it('sends once per video per page load, separately per video', () => {
  trackVideoPlay({ videoId: 'a', title: 'A', placement: 'book' })
  trackVideoPlay({ videoId: 'a', title: 'A', placement: 'book' })
  trackVideoPlay({ videoId: 'b', title: 'B', placement: 'book' })
  expect(gtag).toHaveBeenCalledTimes(2)
})
it('never pushes a GTM {event} object', () => {
  trackVideoPlay({ videoId: 'a', title: 'A', placement: 'home' })
  expect((window as any).dataLayer.some((x: any) => x && x.event === 'video_play')).toBe(false)
})
```

- [ ] **Step 2: Run** `npx vitest run tests/unit/video-tracking.test.ts` → FAIL.
- [ ] **Step 3: Implement** with a module-level `Set<string>` and `gtagEvent` from `@/lib/gtm`; call it in `VideoFacade`'s button `onClick` before `setPlaying(true)`.
- [ ] **Step 4: Run** unit tests + `npm run typecheck` → PASS.
- [ ] **Step 5: Commit** `feat(analytics): GA4 video_play on facade click`.

---

### Task 3: Shared list component + "Watch us perform" on `/book`

**Files:**
- Create: `src/components/media/youtube-video-list.tsx`
- Modify: `src/app/[lang]/book/page.tsx` (first child of the `<aside>`, above the guarantee block)
- Modify: `src/lib/data/book-page.ts` (add `watchHeading`, `watchBody` to the type and both locales)
- Modify: `tests/e2e/book.spec.ts`
- Modify: `docs/seo/change-log.md`

**Interfaces:**
- Consumes: `YOUTUBE_LIBRARY`, `topByWatchTime` (Task 1); `VideoPlacement`, `VideoFacade placement` (Task 2).
- Produces: `export function YoutubeVideoList(props: { videos: YoutubeVideo[]; locale: Locale; placement: VideoPlacement; label: string; className?: string }): JSX.Element` — server component rendering one `JsonLd(youtubeVideoObject({ youtubeId, name: title[locale], description: description[locale], uploadDate, duration }))` per video and a `<ul aria-label={label}>` of `<li>` with `VideoFacade` (vertical when `kind === 'short'`) and an `<h3>` title.

Copy (exact):
- `watchHeading` — es `Míranos en vivo` · en `Watch us perform`
- `watchBody` — es `Escúchanos antes de reservar: así suena Mariachi El Cuis en una presentación real.` · en `Hear us before you book: this is how Mariachi El Cuis sounds at a real performance.`

- [ ] **Step 1: Failing e2e** in `tests/e2e/book.spec.ts`:

```ts
for (const [path, label] of [['/book', 'Míranos en vivo'], ['/en/book', 'Watch us perform']] as const) {
  test(`${path} shows 2 performance videos after the form, no iframe before click`, async ({ page, request }) => {
    expect(await (await request.get(path)).text()).not.toContain('youtube-nocookie.com/embed')
    await page.goto(path)
    const list = page.getByRole('list', { name: label })
    await expect(list.getByRole('button', { name: /^(Play|Reproducir)/ })).toHaveCount(2)
    // form precedes videos in DOM order (mobile stacks in DOM order)
    const formFirst = await page.evaluate((l) => {
      const form = document.querySelector('#main form')!
      const vids = document.querySelector(`[aria-label="${l}"]`)!
      return !!(form.compareDocumentPosition(vids) & Node.DOCUMENT_POSITION_FOLLOWING)
    }, label)
    expect(formFirst).toBe(true)
  })
}
test('clicking a /book video sends video_play', async ({ page }) => {
  await page.goto('/en/book')
  await page.getByRole('list', { name: 'Watch us perform' }).getByRole('button').first().click()
  const sent = await page.evaluate(() =>
    (window.dataLayer ?? []).some((a: any) => a && a[0] === 'event' && a[1] === 'video_play' && a[2]?.placement === 'book'))
  expect(sent).toBe(true)
})
```
(If the facade's aria-label stays English `Play: …` in both locales, keep the regex; don't change facade labels in this task.)

- [ ] **Step 2: Run** `npx playwright test tests/e2e/book.spec.ts` → new tests FAIL.
- [ ] **Step 3: Implement** `YoutubeVideoList`; in `/book` render `<h2 className={asideHeadingCls}>{p.watchHeading}</h2>`, `<p>{p.watchBody}</p>`, `<YoutubeVideoList videos={topByWatchTime(YOUTUBE_LIBRARY, 2, 'performance')} placement="book" label={p.watchHeading} … />`. Keep the aside's existing blocks and order below it.
- [ ] **Step 4: Run** book e2e + `npm test` + `npm run lint` → PASS. Check `/book` Lighthouse locally (`npm run lhci` if configured for `/book`) shows no regression in LCP from the thumbnails (they're `loading="lazy"`).
- [ ] **Step 5: Change-log row**: date, "videos on /book", `/book` + `/en/book`, the 2 IDs and titles; hypothesis "watching a performance lifts booking rate"; baseline `/book`+`/en/book` 30 d to 2026-12-20: ~304 sessions / 4 conversions; check date ship + 28 d.
- [ ] **Step 6: Commit** `feat(book): watch-us-perform videos ranked by watch time`.

---

### Task 4: Home page top performance

**Files:**
- Modify: `src/app/[lang]/page.tsx:110-117` (the `VideoFacade` with the `17anos_clip` S3 source)
- Modify: `tests/e2e/home.spec.ts`
- Modify: `docs/seo/change-log.md`

**Interfaces:**
- Consumes: `topByWatchTime`, `YOUTUBE_LIBRARY` (Task 1); `YoutubeVideoList` (Task 3).

- [ ] **Step 1: Failing e2e**: on `/` and `/en`, the section containing the "Ver más videos" / "See more videos" link has exactly one YouTube facade button whose thumbnail `img[src*="i.ytimg.com/vi/<top performance id>"]`; raw HTML has no `youtube-nocookie.com/embed`; the hero background `<video>` test still passes.
- [ ] **Step 2: Run** `npx playwright test tests/e2e/home.spec.ts` → FAIL.
- [ ] **Step 3: Implement**: replace the S3 facade with `<YoutubeVideoList videos={topByWatchTime(YOUTUBE_LIBRARY, 1, 'performance')} placement="home" label={es ? 'Míranos en vivo' : 'Watch us perform'} />`. Widen the wrapper from `max-w-[280px]` to fit 16:9 (e.g. `max-w-md`) — check it at 375 px and desktop. The 17 Años clip stays on `/media` (already listed there).
- [ ] **Step 4: Run** home e2e + `npm test` → PASS.
- [ ] **Step 5: Change-log row** (home, baseline `/` + `/en` 30 d: 444 sessions / 1 conversion).
- [ ] **Step 6: Commit** `feat(home): show top performance by watch time`.

---

### Task 5: Song videos in the funeral and songs-by-occasion guides — **after 2026-12-25 batch 1 read is recorded**

**Files:**
- Create: `src/components/guides/song-videos.tsx`
- Modify: `src/mdx-components.tsx` (register `SongVideos`)
- Modify: `src/content/guides/mariachi-funeral-songs.{es,en}.mdx`
- Modify: `src/content/guides/best-mariachi-songs-by-occasion.{es,en}.mdx`
- Modify: `src/lib/content/guides.ts` (`dateModified` for both guides = ship date)
- Test: `tests/unit/guides.test.ts`, `tests/e2e/guides.spec.ts`
- Modify: `docs/seo/change-log.md`

**Interfaces:**
- Consumes: `videoById` (Task 1), `YoutubeVideoList` (Task 3).
- Produces: `export function SongVideos(props: { ids: string[]; locale?: Locale }): JSX.Element` — resolves each id with `videoById` (throws on unknown), renders `YoutubeVideoList` with `placement="guide"` and label es `Escucha estas canciones` / en `Hear these songs`. Locale: pass it explicitly in each MDX file (`locale="es"` / `"en"`).

- [ ] **Step 0: Gate.** Confirm the batch 1 and batch 2 rows in `docs/seo/change-log.md` have their 2026-12-25 result filled. If not, stop and report.
- [ ] **Step 1: Failing unit test** in `tests/unit/guides.test.ts`: read each of the four MDX files as text, extract every `ids={[...]}` ID with a regex, and assert `videoById(id)` doesn't throw; assert each `<SongVideos` block has 1–4 ids.
- [ ] **Step 2: Failing e2e** in `tests/e2e/guides.spec.ts`: `/guides/mariachi-funeral-songs` and `/en/...` each have ≥ 2 lists named `Escucha estas canciones` / `Hear these songs`; raw HTML has no `youtube-nocookie.com/embed`.
- [ ] **Step 3: Run** both → FAIL.
- [ ] **Step 4: Implement + place blocks** directly after the list that names the songs:
  - Funeral, "velorio" list: Amor Eterno `rJC-2ytGOxk`, Nadie Es Eterno `HwTO785mxsM`, Un Rinconcito en el Cielo `Db0zaVkKfpE`.
  - Funeral, "panteón" list: Un Puño de Tierra `PZ1xFKiNMzE`, Una Cruz de Madera `me9l8QU0koY`, Cruz de Olvido `h_rePtqVaW8`, Las Golondrinas `nsDyVh7FxC8`. Remove the `([vea nuestro video](/media))` link after Un Puño de Tierra (and its en twin).
  - Songs-by-occasion guide: for each occasion section, up to 3 library videos tagged with that occasion **whose song the section names**; weddings must include Si Nos Dejan `JEOmIrJqqZ8` if the section lists it (add it to the list if the guide's wedding picks allow — builder call, note it in the change-log row).
- [ ] **Step 5: Run** unit + e2e + `npm run build` → PASS.
- [ ] **Step 6: Change-log row** per guide (baseline from GA4 landing sessions/conv and bounce for the 28 d before ship).
- [ ] **Step 7: Commit** `feat(guides): embed matching song performances`.

---

### Task 6: `/media` ordered by watch time with the new videos — **after 2026-12-25 batch 2 read is recorded**

**Files:**
- Modify: `src/app/[lang]/media/page.tsx`
- Modify: `src/lib/data/youtube-videos.ts` (remove `YOUTUBE_PERFORMANCES` / `YOUTUBE_SHORTS` once unused)
- Modify: `tests/unit/youtube-videos.test.ts`, `tests/e2e/about-media.spec.ts`
- Modify: `docs/seo/change-log.md`

**Interfaces:**
- Consumes: `YOUTUBE_LIBRARY`, `topByWatchTime` (Task 1); `VideoFacade placement="media"` (Task 2).

- [ ] **Step 0: Gate** as in Task 5.
- [ ] **Step 1: Failing tests**: e2e — "Canciones completas" list item count equals the number of `performance` videos in the library and its first `h3` is the top performance's title; "Shorts" list count equals the number of `short` videos and is in watch-time order (first `h3` = top short). Each YouTube JSON-LD block on `/media` has a distinct `description`. The 12 S3 clips tests stay as they are.
- [ ] **Step 2: Run** → FAIL.
- [ ] **Step 3: Implement**: the two YouTube sections take `topByWatchTime(YOUTUBE_LIBRARY, Infinity, kind)`; per-video `description[locale]` replaces the shared sentence; pass `placement="media"` to facades. Delete the now-unused derived lists and their "unchanged until Task 6" test.
- [ ] **Step 4: Run** `npm test`, about-media e2e, `npm run build` → PASS.
- [ ] **Step 5: Change-log row** (baseline: 28 d `/media` sessions/conv before ship).
- [ ] **Step 6: Commit** `feat(media): all public videos ordered by watch time`.

---

## Ship order

Tasks 1–4 can ship now as one PR. Tasks 5–6 go in a second PR after the 2026-12-25 reads are logged.
