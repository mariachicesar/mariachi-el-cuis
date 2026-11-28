# SEO click-through program: design (2026-11-27)

## Intent

Get more clicks from Google, **from people in Los Angeles who can book us**, and prove each change
helped. Clicks from outside LA are welcome but are not the goal; bookings are.

## Data behind it (Search Console last 90 days to 2026-11-24; GA4 last 90 days)

- Site: 8,202 impressions, 109 clicks.
- `/guides/mariachi-funeral-songs` (es) 5,063 impr / 42 clicks / **0.83% CTR** / pos 6.7;
  `/en/...` 775 / 7 / 0.9% / 7.1. **71% of all impressions.** Expected CTR at pos ~7 is ~2-4%.
- Impressions by country: Mexico 3,504, USA 2,933, rest of LatAm ~800. Funeral demand is mostly
  informational and international.
- GA4: funeral guide 96 sessions, **0 conversions**. `/book` 409 sessions / 18 conv. Organic search
  151 sessions / 2 conv. Paid search 125 / 9.
- Commercial query "mariachi los angeles" sits at **position 39**.
- Near page 1 with buying intent: quinceañera guide (pos 8-10, ~540 impr, <1% CTR), best songs by
  occasion (pos 9.6-12, ~770 impr), `/en/services` (pos 4.5, 119 impr, **0 clicks**),
  `/en/services/serenata` (pos 8, 52 impr, 0 clicks), city pages (Hollywood pos 8.5-10, 54 impr, 0 clicks).
- Funeral query gaps: "funeral de papá" 69, "funeral de mamá" 58, "velorio" 75, "difuntos" 66+46+35,
  "rancheras para funerales" 17, "panteón" 8, "fallecidos" 25, "padre/madre fallecido(a)" 13.
- GBP: 10 five-star reviews, all parties/birthdays; none funerals.

## Goals / non-goals / anti-goals

- Goal: higher CTR on pages already ranking 4-12, measured US-only and all-countries.
- Goal: every page change logged with a date so before/after can be compared.
- Non-goal: new pages or link building (later).
- Anti-goal: titles that win clicks but break brand rules — no pricing, no same-day/availability
  claims ("con poco aviso", "short notice" must go), no guarantees, only confirmed service cities
  (Beverly Hills, Whittier, Downey, Pasadena, La Habra, Altadena, West Hollywood, Hollywood,
  Santa Monica, Compton) plus "Los Ángeles"/"LA County".
- Anti-goal: changing many page groups at once (makes results unreadable).

## Approaches (decided)

- Tracking: **A — change log + before/after report** (picked) over B weekly email (trend only, no
  attribution) and C dashboard (same data work, more upkeep). Weekly scheduled check may come later.
- Media: **A — YouTube embeds** via existing `VideoFacade youtubeId` (picked) over B S3 re-hosting
  (re-encode work) and C auto-fetch from YouTube API at build (needs API key in site + rebuilds).

## The five workstreams, in order

1. **CTR tracking (repo: ads-mcp).** Extend the Search Console server with page and country filters
   and a read-only `search_console_compare_periods` tool: for a page (or page prefix), N days before
   vs after a date → clicks, impressions, CTR, position, for `country=usa` and all countries, with a
   "too early" flag when post-period < 14 days or impressions < ~100. Change log at
   `mariachi-cuis/docs/seo/change-log.md` (date, pages, what changed, hypothesis). Record a baseline
   snapshot for the pages in workstreams 2-4 before any edit. GA4 city=Los Angeles-area sessions and
   conversions per page as the booking check (add a GA4 page+city read if missing).
2. **Titles + descriptions (repo: mariachi-cuis).** Rewrite `seoTitle`/`description` in
   `src/lib/content/guides.ts` and metadata of `/services`, `/services/[occasion]`, `/mariachi/[city]`,
   home. Lead with the searched phrase, add "Los Ángeles"/LA, a concrete number or list cue, and a
   call to action. Ship in batches: funeral guide first, then quinceañera + occasion guides, then
   services + city pages. One change-log entry per batch.
3. **Funeral song list (mariachi-cuis).** Update both `mariachi-funeral-songs.{es,en}.mdx`: sections
   for papá / mamá / velorio / panteón / rancheras, add songs we play and post (Cruz de Olvido,
   Un Rinconcito en el Cielo, Una Cruz de Madera, Triste Recuerdos, Las Golondrinas, Un Puño de
   Tierra), local CTA near top naming LA County, link videos. Remove "con poco aviso". Bump
   `dateModified`. Ship separately from #2's funeral title change (or together as one logged batch).
4. **Media page (mariachi-cuis).** Add recent YouTube videos (IDs from the posting log /
   `youtube_get_recent_videos`), newest first, correct `uploadDate`, VideoObject JSON-LD; keep
   existing S3 clips below. Only videos already public at deploy time.
5. **Smaller fixes.** www/non-www/http → one canonical host (redirects + canonical tags); check GA4
   key events for `/book` vs `/book/quote-sent` double counting; GBP review from GQ-PAINT (owner
   action, advice only); remove any other availability wording site-wide.

## Left to each workstream's builder

Exact copy, file layout of the new tool, test coverage, which videos to feature. Each workstream
runs its own plan → implement → review, and adds a change-log entry when it ships.
