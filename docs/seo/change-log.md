# SEO change log

Every change to a page's title, description, or content that could move Google clicks gets one
entry here, **on the day it goes live**. Program design:
[`docs/superpowers/specs/2026-11-27-seo-ctr-program-design.md`](../superpowers/specs/2026-11-27-seo-ctr-program-design.md).

## How to use

1. **Before editing a page group**, check that it has a baseline below (or add one).
2. **Ship one batch at a time.** Don't change two page groups in the same 14 days, or the results
   can't be told apart.
3. **Log the batch** in the table: live date, exact paths, what changed, hypothesis, and the date to
   check it (live date + 28 days).
4. **To read the result**, run the read-only ads-mcp tools with the entry's live date as `change_date`:
   - `search_console_compare_periods(business_key="el-cuis", page="/guides/mariachi-funeral-songs", change_date="YYYY-MM-DD")`
     returns clicks, impressions, CTR and position, 28 days before vs after, for `usa` and `all`
     countries. Trust it only when `tooEarly` is false (≥14 days after, ≥100 impressions).
   - `analytics_get_page_city_performance(business_key="el-cuis", start_date=..., end_date=..., page="/guides/mariachi-funeral-songs")`
     is the booking check: sessions and conversions from LA-area cities vs everywhere else.
5. **Record the outcome** in the entry's Result column. Keep it, revert it, or try the next idea.

Page paths are host-agnostic: `/en/services` matches `www.`, bare, `http` and `https` versions
together (Google still indexes several hosts; see workstream 5). A trailing `*` means a prefix.

## Entries

| Live date | Batch | Pages | What changed | Hypothesis | Check on | Result |
|---|---|---|---|---|---|---|
| 2026-11-27 | 0: baseline | Funeral, quinceañera and occasion guides; `/services`, `/services/*`; `/mariachi/*`; home; `/media` (es + en) | Nothing. Baseline snapshot below, taken before any workstream 2-4 edit. | n/a | n/a | n/a |
| 2026-11-27 | 1: funeral guide (titles + song list) | `/guides/mariachi-funeral-songs`, `/en/guides/mariachi-funeral-songs` | **Title (es)** "Canciones de Mariachi para Funeral y Velorio (Mamá y Papá)" → "Canciones de Mariachi para Funeral, Velorio y Difuntos (30+)". **Title (en)** "Mariachi Songs for a Funeral: For Mom, Dad & Loved Ones" → "Mariachi Funeral Songs: 30+ for Mom, Dad & Loved Ones". **Description (es)** "Las canciones que más piden las familias para despedir a mamá, papá o un ser querido: Amor de Madre, Mi Viejo, Yo Te Extrañaré y más. Mariachi en velorios y sepelios de LA, con poco aviso." → "30+ canciones para despedir a un ser querido: Amor de Madre para mamá, Mi Viejo para papá, Amor Eterno y más. ¿Mariachi en Los Ángeles? Cotiza aquí." **Description (en)** "The songs families request most to say goodbye: Mi Viejo, Yo Te Extrañaré, Nadie Es Eterno and more for the viewing, Mass, or burial. Live mariachi across LA County, often on short notice." → "30+ mariachi songs for a funeral, viewing, or burial: Amor de Madre for mom, Mi Viejo for dad, Amor Eterno and more. Need mariachi in Los Angeles? Get a quote." **Content (es + en):** H1 adds difuntos / viewings; sections rebuilt around queried terms (funeral de papá, funeral de mamá, velorio, panteón, rancheras para funerales y difuntos); added Un Rinconcito en el Cielo, Una Cruz de Madera, Tristes Recuerdos; Un Puño de Tierra links to our clip on `/media`; 35 songs total, none dropped; "con poco aviso" / "short notice" removed from the in-article LA County CTA and the funeral end-of-page CTA (`src/components/guides/guide-cta.tsx`); dateModified 2026-11-02 → 2026-11-27. | Snippet and headings that match what people search (papá/mamá/velorio/difuntos, a "30+" list cue, LA quote CTA) lift all-countries CTR from 0.82% (es) / 0.72% (en) 28-d baseline toward 2%+ at similar position; LA-area sessions to the guide stop being near zero. | 2026-12-25 | Interim read 2026-12-15 (after window 2026-11-27..12-12 = 16 of 28 days; tooEarly=false). **es** all: 38 / 4542 / 0.84% / 6.5 → 34 / 3186 / 1.07% / 6.3 (clicks/day 1.36 → 2.12, +56%); usa: 1 / 268 / 0.37% / 7.4 → 2 / 218 / 0.92% / 6.9. **en** all: 5 / 583 / 0.86% / 6.9 → 9 / 633 / 1.42% / 5.9 (clicks/day 0.18 → 0.56); usa: 0 / 48 / 0% / 7.3 → 1 / 139 / 0.72% / 6.8. GA4 landing `/guides/mariachi-funeral-songs` 11-27..12-14: 55 sess / 1 conv, LA-area 2 / 0. CTR up, not yet at the 2% target; final read 2026-12-25. **Early final read 2026-12-21** (owner decision not to wait; after window 2026-11-27..12-18 = 22 of 28 days; tooEarly=false). **es** all: 38 / 4542 / 0.84% / 6.5 → 45 / 4277 / 1.05% / 6.1 (clicks/day 1.36 → 2.05, +51%); usa: 1 / 268 / 0.37% / 7.4 → 2 / 272 / 0.74% / 6.7. **en** all: 5 / 583 / 0.86% / 6.9 → 12 / 1068 / 1.12% / 5.6 (clicks/day 0.18 → 0.55; impressions +83%); usa: 0 / 48 / 0% / 7.3 → 2 / 236 / 0.85% / 6.2. GA4 landing 11-27..12-20: es 68 / 1 (before 28 d: 69 / 0), en 20 / 0 (11 / 0); LA-area 4 / 0. **Keep.** CTR, clicks and position all better in both languages; the 2% CTR target is not met, and LA-area visits are still near zero (the guide's readers are mostly in Mexico and other US states). |
| 2026-11-27 | 2: /media YouTube videos | `/media`, `/en/media` | Added two sections **above** the existing clips (nothing else moved or removed), picked as the **most-viewed public videos** on YouTube as of 2026-11-27 and shown most-viewed first: **Canciones completas / Full songs**, 6 full-length performances (Amor Eterno 1,141 views, Cruz de Olvido, Nadie Es Eterno, Cuando al Panteón (Cruz de Madera), Cual Estrella, Cuando Dos Almas 380); and **Shorts**, the 12 most-viewed public Shorts (Hasta Que Te Conocí 1,507 … El Pávido Návido 708). Click-to-play `VideoFacade youtubeId` (no iframe until click). 18 new VideoObject JSON-LD blocks (`youtubeVideoObject`: embedUrl, watch url, i.ytimg thumbnail, uploadDate = public go-live time, duration); the 12 S3 clips and their JSON-LD are unchanged. Data in `src/lib/data/youtube-videos.ts`. Shipped the same day as batch 1, on a different page group, by owner decision. /media gets almost no search impressions, so the funeral CTR read isn't affected. | Real performances people already watch most (incl. funeral repertoire from batch 1) keep LA-area visitors on /media and lift its booking rate; must **not** drop below baseline (28 d es: 87 sess / 4 conv all, 39 / 1 LA-area). Search volume is too small (0-7 impr / 28 d) to judge CTR. | 2026-12-25 | **Early final read 2026-12-21** (GA4 landing, es + en, 28 d before 10-30..11-26 vs 24 d after 11-27..12-20): all 92 / 4 → 246 / 1; LA-area 43 / 1 → 48 / 0. **Inconclusive, slightly negative.** The session growth is mostly not real visitors: copies of the site running on localhost (e2e runs and local builds) reported to the live GA4 property, 1,650 localhost users vs 286 on mariachielcuis.com (Nov 23 – Dec 20). Those sessions show up under data-center cities (Des Moines, Flint Hill, Phoenix, Ashburn, Boardman …) and pushed site landing sessions from 411 to 1976. LA-area visits held, but conversions fell 4 → 1, and 1-4 bookings is too few to separate from chance. On the guard "must not drop below baseline" it fails on raw count. Batch 8 replaces these sections, so judge `/media` again on batch 8 with Hostname = mariachielcuis.com. Also found: the same localhost runs sent **29 fake `booking_confirmed` + 29 `generate_lead`** (both key events, so 58 GA4 conversions on `/en/book/success`), because the e2e success-page test uses `session_id=cs_test_123`, which passes the Dec 3 Stripe-session check. No GA4 created-event or GTM trigger is involved. Fixed in PR #23 (trackers load only on mariachielcuis.com). Until then, and for all data before it, filter GA4 reads (batches 3-8) to Hostname = mariachielcuis.com. |
| 2026-12-02 | 3: Google reviews on site | `/`, `/en`; `/book`, `/en/book`; `/mariachi/*`, `/en/mariachi/*` | New section **"Lo que dicen nuestros clientes" / "What our clients say"**: three real Google reviews (word for word, first name + last initial), the Google rating line ("5.0 en Google · 11 reseñas", as of 2026-12-02) and a link to all reviews on Google. Home: after the "Míranos en vivo" video. `/book`: between the form and the FAQ, a different three than home. City pages: before the FAQ, rotated by city so neighbouring cities differ. 9 of the 11 Google reviews are used (2 left out as possibly written by people close to the band). **No** review / aggregateRating JSON-LD (Google does not allow self-serving ratings sourced from another site). Titles, descriptions and existing content unchanged. Data in `src/lib/data/reviews.ts`; update it and `GOOGLE_RATING` by hand as reviews arrive. Shipped inside the batch 1 window by owner decision: the funeral guide pages are not touched, so its CTR read is unaffected. **If this merges on a later day, correct the live date and check date.** | Visible proof lifts the booking rate of visitors we already get. Judge on GA4 conversions by landing page, not search CTR (these pages have too few US impressions). Baseline 90 d (2026-08-27..11-24): home es 351 sess / 3 conv, home en 25 / 0, `/book` 349 / 21, `/en/book` 58 / 3, city pages 9 / 0. Must not drop `/book` below baseline. | 2026-12-30 | |
| 2026-12-15 | 4: city pages — real gig proof | New `/mariachi/san-fernando-valley`, `/mariachi/inglewood` (es + en). Upgraded `/mariachi/los-angeles`, `/mariachi/east-los-angeles`, `/mariachi/boyle-heights`, `/mariachi/pico-rivera`, `/mariachi/whittier` (es + en). | Added a "Where we've played in {city}" section listing real gigs from the bookings calendar (Sep–Dec 2026; event type + area only, no client names or addresses). Reviews section now shows Google reviews from clients in that city first (`city` tag in `reviews.ts`: Veronica A. → Whittier, Ben R. → Pico Rivera, Pedro G. → Inglewood, Maria B. → Los Angeles, Giselle P. → East LA). Meta description on these 7 pages switched from price/guarantee copy to proof copy (event count + reviews). Other 19 city pages unchanged. | Pages with real local proof earn more LA-area impressions and clicks for "mariachi {city}" searches, and the two new pages (Valley = ~8 gigs, Inglewood = ~4) start getting impressions where we had no page. Judge on LA-area GA4 sessions/conversions per page, not CTR alone. | 2027-01-12 | |
| 2026-12-21 | 5: performance videos on /book | `/book`, `/en/book` | New first block in the side column (after the booking form on phones): **Míranos en vivo / Watch us perform**, one line of copy and the **top 2 full performances by YouTube watch time** (90 d to 2026-12-18): Cruz de Olvido `h_rePtqVaW8` (1,521 min), Amor Eterno `rJC-2ytGOxk` (1,380 min). Click-to-play facades, 2 VideoObject JSON-LD blocks with unique descriptions. New GA4 event `video_play` (`video_id`, `video_title`, `placement`, `page_path`) on every facade click site-wide; GA4-only, not a key event. Spec `docs/superpowers/specs/2026-12-20-performance-videos-design.md`. | Visitors who can watch the band perform before paying book more: `/book` booking rate rises from the baseline; GA4 shows `video_play` sessions converting above non-watchers. Baseline `/book` + `/en/book` 30 d to 2026-12-20: ~304 sessions / 4 conversions. Live 2026-12-21 (PR #20, merged after the early batch 1-2 reads). GA4 baselines here are raw (no Hostname filter available in the read tool) and include localhost test traffic until PR #23 (2026-12-21); compare the after-read with that in mind, and prefer Hostname = mariachielcuis.com in the GA4 UI. | 2027-01-18 | |
| 2026-12-21 | 6: home featured performance | `/`, `/en` | The "Míranos en vivo / Watch us live" video next to "Ver más videos" changes from the self-hosted 17 Años clip (S3, vertical, and its VideoObject whose embedUrl pointed at the page) to the **#1 full performance by YouTube watch time**: Cruz de Olvido `h_rePtqVaW8`, 16:9 click-to-play with a YouTube VideoObject. The 17 Años clip stays on `/media`. Ships with batch 5. | A real full performance holds home visitors longer and sends more of them to `/book`. Baseline `/` + `/en` 30 d to 2026-12-20: 444 sessions / 1 conversion. Live 2026-12-21 with batch 5. GA4 baselines here are raw (no Hostname filter available in the read tool) and include localhost test traffic until PR #23 (2026-12-21); compare the after-read with that in mind, and prefer Hostname = mariachielcuis.com in the GA4 UI. | 2027-01-18 | |
| 2026-12-21 | 7: song videos in guides | `/guides/mariachi-funeral-songs`, `/guides/best-mariachi-songs-by-occasion` (es + en) | Click-to-play "Escucha estas canciones / Hear these songs" blocks (`<SongVideos>` in the MDX) under sections that already name the song. Funeral: velorio list → Amor Eterno, Nadie Es Eterno, Un Rinconcito en el Cielo; panteón list → Un Puño de Tierra, Una Cruz de Madera, Cruz de Olvido, Las Golondrinas (the "vea nuestro video / watch our video" `/media` link after Un Puño de Tierra is removed). Occasion guide: birthdays → Hermoso Cariño; serenatas → Gema; weddings → Si Nos Dejan; Mexican celebrations → Guadalajara; funerals → Amor Eterno, Las Golondrinas. No video repeats within a page; one VideoObject per video. Titles, descriptions and song lists unchanged. | Readers who can hear the songs stay longer and more of them go on to `/book`; the guides already hold readers best (bounce ~45%). Baseline GA4 landing 28 d before (2026-11-23..12-20), sess / conv (LA-area): funeral es 75 / 1 (3 / 0), en 24 / 0 (1 / 0); occasion es 6 / 0 (0 / 0), en 36 / 0 (2 / 0); both guides 141 / 1 (6 / 0). Live 2026-12-21 (PR #21) with dateModified → 2026-12-21 (funeral was 2026-11-27, occasion was 2026-11-02). Batch 1's read was taken early on 2026-12-21, so its window is closed before this ships. GA4 baselines here are raw (no Hostname filter available in the read tool) and include localhost test traffic until PR #23 (2026-12-21); compare the after-read with that in mind, and prefer Hostname = mariachielcuis.com in the GA4 UI. | 2027-01-18 | |
| 2026-12-21 | 8: /media by watch time | `/media`, `/en/media` | YouTube sections now list **every public video in the library** (17 full songs, 37 Shorts; was 6 + 12) ordered by **minutes watched in 90 days** instead of views (Cruz de Olvido first; Shorts led by El Columpio). Each YouTube VideoObject gets its own description instead of one shared sentence. Video plays on `/media` and `/about` now report `placement` `media` / `about`. The 12 S3 clips are unchanged. | More real performances, best-held first, keep `/media` visitors watching longer and lift its booking rate above the batch-2 read. Baseline GA4 landing 28 d before (2026-11-23..12-20): `/media` 226 / 1 (LA-area 54 / 0), `/en/media` 32 / 0 (2 / 0); about 40% of `/media` sessions come from data-center cities (Des Moines, Phoenix, Flint Hill, Ashburn, Boardman), i.e. localhost test traffic. Live 2026-12-21 (PR #21). GA4 baselines here are raw (no Hostname filter available in the read tool) and include localhost test traffic until PR #23 (2026-12-21); compare the after-read with that in mind, and prefer Hostname = mariachielcuis.com in the GA4 UI. | 2027-01-18 | |
| 2026-12-28 | 9: /en/services title, cost guide year, old musician URLs | `/en/services`; `/guides/mariachi-cost-los-angeles` (es + en); `/about/{violin,trompeta,guitarron,vihuela,voz-y-guitarra}` (es + en) | **Title (en)** `/en/services`: "Mariachi services & pricing · Mariachi El Cuis" → "Mariachi Prices & Services in Los Angeles \| 7 Songs $430" (search title only; H1, description and page content unchanged; Spanish `/services` unchanged). **Cost guide title** "Precios 2026" / "2026 Prices" → "Precios 2027" / "2027 Prices", dateModified 2026-11-02 → 2026-12-28; prices and content unchanged. **Redirects:** the five old instrument-named musician URLs returned 404 (two still indexed on www) and now 308 to `/about` or `/en/about`. Source: Search Console audit 2026-12-28. **If this merges on a later day, correct the live date and check date.** | A title that names Los Angeles and a price gets `/en/services` its first clicks. Baseline Search Console 2026-09-28..12-27, all countries, hosts merged: 331 impressions / 0 clicks / position 6. The cost guide keeps its CTR into 2027 instead of looking a year old. The redirects are housekeeping and are not measured. | 2027-01-25 | |
| 2026-12-28 | 10: guide quick lists + links to the Los Angeles page | `/guides/mariachi-funeral-songs`, `/guides/best-mariachi-songs-by-occasion` (es + en); the booking box under all 7 guides (es + en) | **Funeral guide:** new first section "10 canciones de mariachi para despedir a un ser querido" / "10 mariachi funeral songs to start with", a numbered list of ten songs already in the guide (a starting point, not a ranking). **Occasion guide:** new first section "La lista rápida: más de 30 canciones de mariachi para pedir" / "The quick list: 30+ mariachi songs to request", 31 songs from `repertoire.ts` grouped as birthdays, romantic, party and dance, sing-along classics, farewells. **Links:** the intro box of both guides now links "Los Ángeles" to `/mariachi/los-angeles`, and the booking box under every guide adds one line linking to it (no guide linked to any city page before). Titles and descriptions unchanged; dateModified 2026-12-21 → 2026-12-28 on both guides. Source: Search Console audit 2026-12-28. **Overlaps batch 7** (same two guides, live 2026-12-21, check 2027-01-18): if this ships before that date, batch 7's read cannot be separated from this one. **If this merges on a later day, correct the live date and check date.** | A list at the top matches "list" and "10 mejores" searches and lifts CTR: occasion guide (en) 12,814 impressions / 0.3% CTR; funeral queries at positions 5-9 with 0-2% CTR (Search Console 2026-09-28..12-27). Links from the pages that hold 93% of impressions help `/mariachi/los-angeles` (es not indexed on the bare host; "mariachi los angeles" searches at positions 13-36) get crawled and rank. | 2027-01-25 | |

## Baselines

### 2026-12-15: before batch 4 (city pages, real gig proof)

Pulled 2026-12-15 with `search_console_compare_periods(change_date="2026-12-15")`, baseline-only.
Before window **2026-11-17..2026-12-12 (26 days)**, because Search Console data ends 2026-12-12. Hosts merged.

| Page | Path | 26 d USA | 26 d all |
|---|---|---|---|
| City pages (es, all) | `/mariachi/*` | 0 / 7 / 0.0% / 41.6 | 0 / 66 / 0.0% / 11.8 |
| City pages (en, all) | `/en/mariachi/*` | 0 / 38 / 0.0% / 14.9 | 5 / 262 / 1.91% / 7.6 |
| San Fernando Valley (es, new) | `/mariachi/san-fernando-valley` | 0 / 0 / – / – | 0 / 0 / – / – |
| San Fernando Valley (en, new) | `/en/mariachi/san-fernando-valley` | 0 / 0 / – / – | 0 / 0 / – / – |
| Inglewood (es, new) | `/mariachi/inglewood` | 0 / 0 / – / – | 0 / 0 / – / – |
| Inglewood (en, new) | `/en/mariachi/inglewood` | 0 / 0 / – / – | 0 / 0 / – / – |
| Los Angeles (es) | `/mariachi/los-angeles` | 0 / 0 / – / – | 0 / 1 / 0.0% / 7.0 |
| Los Angeles (en) | `/en/mariachi/los-angeles` | 0 / 33 / 0.0% / 15.9 | 2 / 183 / 1.09% / 8.1 |
| East LA (es) | `/mariachi/east-los-angeles` | 0 / 0 / – / – | 0 / 0 / – / – |
| East LA (en) | `/en/mariachi/east-los-angeles` | 0 / 0 / – / – | 2 / 35 / 5.71% / 5.3 |
| Boyle Heights (es) | `/mariachi/boyle-heights` | 0 / 0 / – / – | 0 / 0 / – / – |
| Boyle Heights (en) | `/en/mariachi/boyle-heights` | 0 / 0 / – / – | 0 / 1 / 0.0% / 7.0 |
| Pico Rivera (es) | `/mariachi/pico-rivera` | 0 / 0 / – / – | 0 / 2 / 0.0% / 15.0 |
| Pico Rivera (en) | `/en/mariachi/pico-rivera` | 0 / 0 / – / – | 0 / 10 / 0.0% / 13.8 |
| Whittier (es) | `/mariachi/whittier` | 0 / 0 / – / – | 0 / 0 / – / – |
| Whittier (en) | `/en/mariachi/whittier` | 0 / 0 / – / – | 0 / 0 / – / – |

GA4 landing-page baseline (2026-11-27..2026-12-14, `analytics_get_page_city_performance`):
`/mariachi/*` 25 sess / 0 conv (LA-area 5 / 0; only `/mariachi/downey` returned);
`/en/mariachi/*` 16 / 0 (LA-area 7 / 0; downey 5, east-los-angeles 4, huntington-park 2, los-angeles 2, bell 1, bell-gardens 1, boyle-heights 1).
None of the 7 batch 4 pages had a GA4 landing session except `/en/mariachi/east-los-angeles` (4 / 0, LA-area 2), `/en/mariachi/los-angeles` (2 / 0, LA-area 1) and `/en/mariachi/boyle-heights` (1 / 0).

Queries: none of "mariachi san fernando valley", "mariachi inglewood", "mariachi east los angeles",
"mariachi boyle heights", "mariachi pico rivera", "mariachi whittier" had a row in Search Console
(28 d or 90 d, usa or all). "mariachi los angeles": 28 d all 0 / 2 / 0% / 21.5, usa 0 / 1 / 0% / 38.

### 2026-11-27: before workstreams 2-4

Pulled 2026-11-27 with `search_console_compare_periods` (change_date 2026-11-25, baseline-only) and
`analytics_get_page_city_performance`. Search Console data ends 2026-11-24 (3-day lag). Raw data:
[`baselines/2026-11-27.json`](baselines/2026-11-27.json).

Reading notes:
- The funeral guide's impressions are recent: 4,504 of its 5,063 90-day impressions came in the last
  28 days, so compare against the **28-day** baseline.
- US impressions are a small share for the guides (funeral es: 267 of 4,504 in 28 d). A US-only CTR
  change on these pages will be too noisy until volume grows; judge them on all countries first.
- GA4 counts sessions from all channels, not just organic search.

#### Search Console — per page group

Before windows: **28 d = 2026-10-28..2026-11-24**, **90 d = 2026-08-27..2026-11-24**. Hosts merged (www / non-www / http). Columns: clicks | impressions | CTR | avg position.

| Page | Path | 28 d USA | 28 d all | 90 d USA | 90 d all |
|---|---|---|---|---|---|
| Funeral guide (es) | `/guides/mariachi-funeral-songs` | 1 / 267 / 0.37% / 7.4 | 37 / 4504 / 0.82% / 6.5 | 1 / 268 / 0.37% / 7.5 | 42 / 5063 / 0.83% / 6.7 |
| Funeral guide (en) | `/en/guides/mariachi-funeral-songs` | 0 / 38 / 0.0% / 7.3 | 4 / 556 / 0.72% / 6.9 | 0 / 43 / 0.0% / 8.0 | 7 / 775 / 0.9% / 7.1 |
| Quinceañera guide (es) | `/guides/quinceanera-song-guide` | 0 / 7 / 0.0% / 15.3 | 3 / 273 / 1.1% / 9.4 | 0 / 7 / 0.0% / 15.3 | 3 / 371 / 0.81% / 10.0 |
| Quinceañera guide (en) | `/en/guides/quinceanera-song-guide` | 0 / 10 / 0.0% / 3.4 | 2 / 132 / 1.52% / 7.3 | 0 / 12 / 0.0% / 5.6 | 2 / 183 / 1.09% / 7.9 |
| Songs by occasion (es) | `/guides/best-mariachi-songs-by-occasion` | 0 / 2 / 0.0% / 11.0 | 0 / 84 / 0.0% / 8.6 | 0 / 2 / 0.0% / 11.0 | 0 / 163 / 0.0% / 12.3 |
| Songs by occasion (en) | `/en/guides/best-mariachi-songs-by-occasion` | 0 / 50 / 0.0% / 14.5 | 6 / 379 / 1.58% / 8.7 | 1 / 77 / 1.3% / 19.9 | 10 / 613 / 1.63% / 9.6 |
| Services (es) | `/services` | 0 / 0 / 0.0% / – | 0 / 0 / 0.0% / – | 0 / 0 / 0.0% / – | 0 / 3 / 0.0% / 8.0 |
| Services (en) | `/en/services` | 0 / 6 / 0.0% / 12.5 | 0 / 112 / 0.0% / 4.4 | 0 / 6 / 0.0% / 12.5 | 0 / 122 / 0.0% / 4.4 |
| Services/[occasion] (es, all) | `/services/*` | 0 / 4 / 0.0% / 9.2 | 1 / 61 / 1.64% / 12.5 | 0 / 4 / 0.0% / 9.2 | 1 / 61 / 1.64% / 12.5 |
| Services/[occasion] (en, all) | `/en/services/*` | 0 / 21 / 0.0% / 12.2 | 0 / 57 / 0.0% / 7.7 | 0 / 21 / 0.0% / 12.2 | 0 / 57 / 0.0% / 7.7 |
| City pages (es, all) | `/mariachi/*` | 0 / 1 / 0.0% / 11.0 | 0 / 38 / 0.0% / 5.8 | 0 / 5 / 0.0% / 36.4 | 0 / 85 / 0.0% / 8.9 |
| City pages (en, all) | `/en/mariachi/*` | 0 / 12 / 0.0% / 11.1 | 2 / 105 / 1.9% / 5.5 | 0 / 15 / 0.0% / 12.5 | 6 / 255 / 2.35% / 7.0 |
| Home (es) | `/` | 1 / 16 / 6.25% / 14.6 | 3 / 60 / 5.0% / 8.2 | 1 / 25 / 4.0% / 19.7 | 11 / 157 / 7.01% / 7.4 |
| Home (en) | `/en` | 1 / 7 / 14.29% / 5.6 | 9 / 52 / 17.31% / 8.1 | 1 / 7 / 14.29% / 5.6 | 19 / 105 / 18.1% / 5.3 |
| Media (es) | `/media` | 0 / 0 / 0.0% / – | 0 / 0 / 0.0% / – | 0 / 0 / 0.0% / – | 0 / 0 / 0.0% / – |
| Media (en) | `/en/media` | 0 / 3 / 0.0% / 1.7 | 0 / 7 / 0.0% / 2.4 | 0 / 3 / 0.0% / 1.7 | 0 / 9 / 0.0% / 3.8 |

Cell format: clicks / impressions / CTR / position.

#### Search Console — individual service and city pages (90 d)

| Page | USA | All countries |
|---|---|---|
| `/en/mariachi/los-angeles` | 0 / 11 / 0.0% / 16.5 | 2 / 113 / 1.77% / 7.0 |
| `/en/mariachi/east-los-angeles` | 0 / 4 / 0.0% / 1.5 | 1 / 68 / 1.47% / 6.2 |
| `/services/serenata` | 0 / 4 / 0.0% / 9.2 | 1 / 60 / 1.67% / 11.1 |
| `/en/services/serenata` | 0 / 20 / 0.0% / 12.8 | 0 / 52 / 0.0% / 8.0 |
| `/mariachi/hollywood` | 0 / 3 / 0.0% / 26.0 | 0 / 31 / 0.0% / 8.5 |
| `/en/mariachi/hollywood` | 0 / 0 / – / – | 0 / 23 / 0.0% / 10.0 |
| `/en/mariachi/south-gate` | 0 / 0 / – / – | 0 / 19 / 0.0% / 7.0 |
| `/mariachi/south-gate` | 0 / 0 / – / – | 0 / 14 / 0.0% / 5.6 |
| `/mariachi/los-angeles` | 0 / 1 / 0.0% / 45.0 | 0 / 8 / 0.0% / 11.1 |
| `/en/mariachi/boyle-heights` | 0 / 0 / – / – | 1 / 8 / 12.5% / 6.8 |
| `/mariachi/pasadena` | 0 / 0 / – / – | 0 / 6 / 0.0% / 6.5 |
| `/en/mariachi/lynwood` | 0 / 0 / – / – | 0 / 6 / 0.0% / 8.2 |
| `/en/services/quinceanera` | 0 / 1 / 0.0% / 1.0 | 0 / 5 / 0.0% / 4.2 |
| `/mariachi/altadena` | 0 / 0 / – / – | 0 / 5 / 0.0% / 7.0 |
| `/mariachi/beverly-hills` | 0 / 0 / – / – | 0 / 5 / 0.0% / 10.6 |
| `/mariachi/norwalk` | 0 / 0 / – / – | 0 / 5 / 0.0% / 9.6 |
| `/en/mariachi/maywood` | 0 / 0 / – / – | 1 / 4 / 25.0% / 4.2 |
| `/en/mariachi/pico-rivera` | 0 / 0 / – / – | 0 / 4 / 0.0% / 8.8 |
| `/mariachi/downey` | 0 / 0 / – / – | 0 / 3 / 0.0% / 9.0 |
| `/mariachi/boyle-heights` | 0 / 0 / – / – | 0 / 2 / 0.0% / 4.5 |
| `/mariachi/lynwood` | 0 / 0 / – / – | 0 / 2 / 0.0% / 17.0 |
| `/en/mariachi/huntington-park` | 0 / 0 / – / – | 0 / 2 / 0.0% / 4.0 |
| `/en/mariachi/bell-gardens` | 0 / 0 / – / – | 0 / 2 / 0.0% / 4.0 |
| `/en/mariachi/whittier` | 0 / 0 / – / – | 0 / 2 / 0.0% / 8.5 |
| `/services/quinceanera` | 0 / 0 / – / – | 0 / 1 / 0.0% / 96.0 |
| `/mariachi/west-hollywood` | 0 / 1 / 0.0% / 59.0 | 0 / 1 / 0.0% / 59.0 |
| `/mariachi/east-los-angeles` | 0 / 0 / – / – | 0 / 1 / 0.0% / 6.0 |
| `/mariachi/montebello` | 0 / 0 / – / – | 0 / 1 / 0.0% / 9.0 |
| `/mariachi/whittier` | 0 / 0 / – / – | 0 / 1 / 0.0% / 7.0 |
| `/en/mariachi/downey` | 0 / 0 / – / – | 1 / 1 / 100.0% / 1.0 |
| `/en/mariachi/bell` | 0 / 0 / – / – | 0 / 1 / 0.0% / 8.0 |
| `/en/mariachi/cudahy` | 0 / 0 / – / – | 0 / 1 / 0.0% / 9.0 |
| `/en/mariachi/commerce` | 0 / 0 / – / – | 0 / 1 / 0.0% / 3.0 |

Per-URL rows summed across hosts; position is impression-weighted. Pages with zero impressions are omitted.

#### GA4 — sessions and conversions by landing page (LA-area vs all)

LA-area = Los Angeles, Beverly Hills, Whittier, Downey, Pasadena, La Habra, Altadena, West Hollywood, Hollywood, Santa Monica, Compton (GA4 `city`). Metric `conversions`, dimension `landingPage`, all channels (not organic-only).

| Page | Path | 28 d all (sess / conv) | 28 d LA-area | 90 d all | 90 d LA-area |
|---|---|---|---|---|---|
| Funeral guide (es) | `/guides/mariachi-funeral-songs` | 67 / 0 | 2 / 0 | 78 / 0 | 3 / 0 |
| Funeral guide (en) | `/en/guides/mariachi-funeral-songs` | 11 / 0 | 1 / 0 | 14 / 0 | 2 / 0 |
| Quinceañera guide (es) | `/guides/quinceanera-song-guide` | 8 / 0 | 1 / 0 | 8 / 0 | 1 / 0 |
| Quinceañera guide (en) | `/en/guides/quinceanera-song-guide` | 4 / 0 | 0 / 0 | 4 / 0 | 0 / 0 |
| Songs by occasion (es) | `/guides/best-mariachi-songs-by-occasion` | 6 / 0 | 0 / 0 | 8 / 0 | 1 / 0 |
| Songs by occasion (en) | `/en/guides/best-mariachi-songs-by-occasion` | 9 / 0 | 1 / 0 | 20 / 0 | 2 / 0 |
| Services (es) | `/services` | 1 / 0 | 0 / 0 | 6 / 0 | 0 / 0 |
| Services (en) | `/en/services` | 2 / 0 | 0 / 0 | 3 / 0 | 1 / 0 |
| Services/[occasion] (es, all) | `/services/*` | 5 / 1 | 0 / 0 | 5 / 1 | 0 / 0 |
| Services/[occasion] (en, all) | `/en/services/*` | 0 / 0 | 0 / 0 | 0 / 0 | 0 / 0 |
| City pages (es, all) | `/mariachi/*` | 4 / 0 | 0 / 0 | 4 / 0 | 0 / 0 |
| City pages (en, all) | `/en/mariachi/*` | 2 / 0 | 0 / 0 | 5 / 0 | 2 / 0 |
| Home (es) | `/` | 38 / 0 | 12 / 0 | 351 / 3 | 112 / 2 |
| Home (en) | `/en` | 15 / 0 | 3 / 0 | 25 / 0 | 6 / 0 |
| Media (es) | `/media` | 87 / 4 | 39 / 1 | 172 / 6 | 69 / 1 |
| Media (en) | `/en/media` | 7 / 0 | 2 / 0 | 10 / 0 | 2 / 0 |
| Book (reference) | `/book` | 31 / 2 | 11 / 2 | 349 / 21 | 195 / 13 |
| Book en (reference) | `/en/book` | 50 / 3 | 18 / 1 | 58 / 3 | 25 / 1 |
| **Site total 28 d** | | 423 / 13 | 108 / 6 | | |
| **Site total 90 d** | | 1271 / 37 | 468 / 19 | | |

