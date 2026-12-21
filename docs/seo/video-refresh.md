# Monthly video refresh

Keeps the site's YouTube videos ranked by **watch time** (minutes watched in the last 90 days).
Data lives in `src/lib/data/youtube-videos.ts`. Spec:
`docs/superpowers/specs/2026-12-20-performance-videos-design.md`.

## Steps (about once a month)

1. Pull data with the ads-mcp YouTube tools (`business_key: el-cuis`):
   - `youtube_get_analytics` with `date_range: LAST_90_DAYS`, `dimension: video` (minutes
     watched and average view seconds per video; returns the top 25 by views).
   - `youtube_get_recent_videos` with `limit: 50` (titles, publish times, durations).
2. Check each candidate is public:
   `https://www.youtube.com/oembed?url=https://www.youtube.com/watch?v=<id>&format=json` must
   return 200. Scheduled or private videos return 401/403: leave them out.
3. Check orientation: `https://www.youtube.com/shorts/<id>` returns 200 for a Short
   (`kind: 'short'`), 303 for a 16:9 video (`kind: 'performance'`).
4. Update `youtube-videos.ts`: set `RANKED_AT`, update `watchMinutes90d` and
   `avgViewSeconds` (videos absent from the analytics rows get 0), add new public videos with a
   clean title, a **unique** es/en description and `occasions` tags.
5. Update the snapshot test in `tests/unit/youtube-videos.test.ts` ("top performances reflect
   the … snapshot") if the top 2 changed, then run `npm test`.
6. In GA4, look at `video_play` events (by `placement` and `video_id`) and at bookings from
   sessions with a play vs. without. Note the read in `docs/seo/change-log.md`.

## One-time GA4 setup (owner)

GA4 Admin → Custom definitions → Create custom dimension, scope **Event**:
- `video_id` (event parameter `video_id`)
- `placement` (event parameter `placement`)

Without these, `video_play` still counts, but reports can't split by video or page.

## Known gaps (2026-12-20)

Six older public videos aren't in the library yet because the recent-videos pull (50 max)
doesn't return their duration or publish time: `Z0UKOEgPNq0` (El Columpio), `-zm7nrmW6Yo`
(Corrido de Mazatlán), `wq6vJlvywVs` (Vuela Paloma), `zUOAkX74h6M` (Una Pura y Dos con Sal,
clip), `_QcWcik8MQo` (Ella), `uG7Ewj4gYG4` (Los Jabalines). Their watch time is 115–332 min
(Shorts-like), so they don't change the top performances.
