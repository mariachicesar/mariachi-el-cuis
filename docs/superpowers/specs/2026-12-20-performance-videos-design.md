# Performance videos where people decide to book — design

Date: 2026-12-20 · Status: draft for approval

## Intent

Win more bookings (paid deposits). Many clients want to **see the band perform before they
book**, so video is proof, not decoration. Use YouTube data to show the videos that actually hold
viewers, and put them on the pages where people decide, so visitors stay longer and book.

## What we know (data pulled 2026-12-20)

- Channel: 66 videos, 43 subscribers. Last 90 days: 32k views; 76% from the Shorts feed, 7%
  YouTube search, only 95 views from external sites (our site barely plays them).
- **Watch time, not views, separates the videos.** Full performances hold ~55–70 s on average;
  Shorts ~12–28 s. Top by minutes watched (90 days): Cruz de Olvido full `h_rePtqVaW8` 1,521 min,
  Amor Eterno `rJC-2ytGOxk` 1,380, Nadie Es Eterno `HwTO785mxsM` 839. Best Short for its length:
  Si Nos Dejan `JEOmIrJqqZ8` (43 s avg on a 53 s clip). Most-viewed Short Hasta Que Te Conocí:
  1,536 views but only 176 min.
- New Shorts since the 2026-11-27 `/media` update are titled by occasion: funeral (Una Cruz de
  Madera, Cruz de Olvido, Las Golondrinas, Un Rinconcito en el Cielo, Triste Recuerdos), wedding
  (Si Nos Dejan), serenata, party, posadas/holidays. ~30 public videos aren't on the site yet.
- GA4, last 30 days: `/` 329 sessions; `/media` 236 sessions, 1 conversion; `/book` + `/en/book`
  ~304 sessions, 4 conversions (Google Ads land here). Funeral guide 78 sessions at 46% bounce and
  songs-by-occasion guide 37 at 43%, the only pages people really stay on.
- **`/book` has no video.** Guides have no video. Video plays are **not tracked** today
  (`src/components/media/video-facade.tsx` fires nothing).

## Goals

1. Show the band performing on `/book`, the home page and the two song guides, picked by watch
   time.
2. Track video plays in GA4 so we can see whether watchers book more than non-watchers.
3. Bring `/media` up to date and order it by watch time.
4. A repeatable monthly refresh: pull YouTube data, re-rank, update the site.

## Non-goals

- Automatic ranking from the YouTube API inside the site (option 2, rejected: needs a YouTube
  login in the site and the site would change unreviewed).
- Re-hosting YouTube videos on S3; new video production; YouTube titles/descriptions.
- Fixing the site-wide ~90%+ bounce rate (looks like a tracking/bot issue; separate task).

## Anti-goals (fail even if it "works")

- `/book` gets slower or the booking form is pushed below the fold → fewer deposits.
- Any iframe loads before the visitor clicks (keep the facade pattern).
- Copy promising "the same musicians you see in the videos" or any guarantee other than no subs.

## Constraints

- Bilingual (es default, `/en`); every new label in both languages.
- Existing `VideoFacade` (`youtube-nocookie.com`, iframe only on click); CSP already allows it.
- VideoObject JSON-LD via `youtubeVideoObject` in `src/lib/seo/jsonld.ts`, with a **unique**
  name/description per video (current `/media` reuses one sentence — don't copy that).
- Only list a video once it's public (oEmbed check, as the data file already notes). 7 recent
  Shorts show 0 views and may still be scheduled.
- `/media` batch 2 has a baseline check due **2026-12-25** (`docs/seo/change-log.md`). Changing
  `/media` before then muddies that result.
- The funeral guide (change-log batch 1) has its final read due the same day, 2026-12-25, so the
  guide embeds also wait until that read is recorded.
- Log SEO-visible changes in `docs/seo/change-log.md`.

## Approaches

1. **Hand-picked list refreshed monthly from YouTube data — picked.** Pull numbers with the
   ads-mcp YouTube tools, update `src/lib/data/youtube-videos.ts`, place top videos on decision
   pages. Builds on what exists, no new secrets, every change reviewed. Trade-off: only as fresh
   as the last refresh.
2. Automatic ranking at build/revalidate from the YouTube Analytics API. Always current, but
   watch-time data needs OAuth credentials in the site and unreviewed changes. Rejected (also
   rejected in the 2026-11-27 SEO spec).
3. Only update `/media`. Fastest, but `/media` converts 1/month and `/book` stays video-less.
   Rejected.

## Design

### Data (`src/lib/data/youtube-videos.ts`)
- Add per-video `watchMinutes90d` and `avgViewSeconds` snapshot fields, plus one exported
  `RANKED_AT` date for the snapshot.
- Add the new public videos (performances and Shorts) with real public `uploadDate`.
- Add an optional `occasions` tag per video (`funeral`, `wedding`, `serenata`, `party`,
  `holiday`) so guides can pick matching clips without hard-coding IDs in several places.
- Export helpers: `topByWatchTime(list, n)`; keep `newestFirst`.

### Play tracking
- `VideoFacade` gets optional `trackingId` (YouTube ID or clip name) and fires GA4
  `video_play` once per video per page load on click, with `video_id`, `video_title`,
  `page_path`, `placement` (e.g. `book`, `home`, `guide`, `media`). Via `gtagEvent`.
- GA4-only: **not** a key event, not pushed to GTM/Meta, not imported into Google Ads.
- Register `video_id` and `placement` as GA4 custom dimensions (owner action in GA4 UI, or via
  the analytics MCP if it supports it) so reports can segment.

### `/book`
- A "Watch us perform / Míranos en vivo" block with the **top 2 full performances by watch time**
  (16:9), plus one line of copy.
- Placement: first item in the existing `<aside>` (`src/app/[lang]/book/page.tsx`), above the
  guarantee. The aside already follows `BookingWizard` in the grid, so on mobile it lands
  directly **after** the form and on desktop beside it. Never above the form.
- VideoObject JSON-LD for those videos.

### Home (`/`)
- The video spot next to "see more videos" shows the **#1 performance by watch time** instead of
  the S3 "17 Años" clip (the clip stays on `/media`).

### Guides (funeral songs, songs by occasion)
- Under a song's entry in the MDX, embed that song's video when we have one (funeral: Cruz de
  Olvido, Las Golondrinas, Cuando al Panteón / Una Cruz de Madera, Un Rinconcito en el Cielo,
  Nadie Es Eterno, Amor Eterno; occasion guide: Si Nos Dejan for weddings, serenata and party
  picks). Max ~1 video per song, facade only. VideoObject per embedded video.

### `/media` — ships after the 2026-12-25 check is recorded
- Add the ~30 missing public videos; order each section by watch time (performances first, then
  Shorts); unique descriptions per video.
- The 10 full-length Guadalupana/Mother's-songs uploads of 2026-11-30 (1–4 views each) go in only
  if oEmbed shows them public; they'll rank low until they collect watch time. (Builder call.)

### Monthly refresh (documented in `docs/seo/` as a short runbook)
1. `youtube_get_analytics` (`el-cuis`, `LAST_90_DAYS`, `dimension: video`) and
   `youtube_get_recent_videos` (limit 50).
2. Update snapshot fields + `RANKED_AT`, add new public videos, oEmbed-check each.
3. Glance at GA4 `video_play` and bookings; note it in the change log.

## Success measures (baseline → check 28 days after ship)
- `/book` + `/en/book` conversions: 4 per ~304 sessions (30 d, 2026-12-20).
- Share of `/book` sessions with a `video_play`, and booking rate with vs. without a play.
- Engagement time on `/book`, `/`, guides. YouTube external-URL views (95 in 90 days).

## Left to the builder
- Exact copy for the `/book` video block (both languages, no extra guarantees).
- Which MDX entries map to which clip, from the `occasions` tags.
- Whether `video_play` dedupe lives in `VideoFacade` or a small helper like `booking-funnel.ts`.
- Titles for older channel videos missing from the data file (`Z0UKOEgPNq0`, `-zm7nrmW6Yo`,
  `wq6vJlvywVs`, `zUOAkX74h6M`, `_QcWcik8MQo`, `uG7Ewj4gYG4`) — look up before ranking them.
