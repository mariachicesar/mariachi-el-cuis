import type { Locale } from '@/lib/i18n/locales'

// Videos on the El Cuis YouTube channel (UCmLUW223ra_Ridb7Ewh3qWQ) shown on /media.
// Source: docs pulled 2026-11-27 with ads-mcp `youtube_get_recent_videos` +
// `youtube_list_scheduled` (seo-data/youtube-recent-videos-2026-11-27.md).
//
// `uploadDate` is when the video went (or goes) PUBLIC, as a UTC timestamp:
// - regular uploads: the API `publishedAt`;
// - scheduled Shorts: the scheduled `publishAt`. YouTube's `publishedAt` is the
//   private upload time for those, which is NOT the go-live date.
// Only list a video once it is public. Every Short below is public by
// 2026-12-12T18:00Z; re-check each with oEmbed before shipping a change here.
export type YoutubeVideo = {
  youtubeId: string
  uploadDate: string
  duration: string
  title: Record<Locale, string>
}

const same = (t: string): Record<Locale, string> => ({ es: t, en: t })

// Full-length live performances (16:9).
export const YOUTUBE_PERFORMANCES: YoutubeVideo[] = [
  {
    youtubeId: 'Vta_d3326Y4',
    uploadDate: '2026-11-06T18:24:53Z',
    duration: 'PT2M53S',
    title: same('Cuando al Panteón (Cruz de Madera)'),
  },
  {
    youtubeId: 'UtmMbD5jfpM',
    uploadDate: '2026-11-06T18:24:05Z',
    duration: 'PT2M3S',
    title: same('Las Golondrinas'),
  },
  {
    youtubeId: 'l692f5-nWGg',
    uploadDate: '2026-11-06T18:23:40Z',
    duration: 'PT3M7S',
    title: same('La Barca de Oro'),
  },
  {
    youtubeId: 'hG_jpUssMl8',
    uploadDate: '2026-11-06T18:22:32Z',
    duration: 'PT3M15S',
    title: same('Cuando Dos Almas'),
  },
  {
    youtubeId: '7B-O0NZEAsU',
    uploadDate: '2026-11-06T18:21:34Z',
    duration: 'PT3M9S',
    title: same('Cual Estrella'),
  },
  {
    youtubeId: 'h_rePtqVaW8',
    uploadDate: '2026-11-06T18:21:06Z',
    duration: 'PT3M21S',
    title: same('Cruz de Olvido'),
  },
  {
    youtubeId: 'rJC-2ytGOxk',
    uploadDate: '2026-11-06T18:20:31Z',
    duration: 'PT4M39S',
    title: same('Amor Eterno'),
  },
  {
    youtubeId: 'HwTO785mxsM',
    uploadDate: '2026-11-06T18:18:56Z',
    duration: 'PT3M17S',
    title: same('Nadie Es Eterno'),
  },
  {
    youtubeId: '290OOsePAsw',
    uploadDate: '2026-11-06T17:58:35Z',
    duration: 'PT2M26S',
    title: same('Hasta Donde Te Quiero'),
  },
]

// Vertical Shorts (9:16); uploadDate = scheduled publishAt.
export const YOUTUBE_SHORTS: YoutubeVideo[] = [
  {
    youtubeId: 'Nrl5J8PWI1E',
    uploadDate: '2026-12-12T18:00:00Z',
    duration: 'PT1M38S',
    title: same('La Diferencia'),
  },
  {
    youtubeId: 'XYf3my6yv8E',
    uploadDate: '2026-12-11T03:00:00Z',
    duration: 'PT44S',
    title: same('Puñales de Fuego'),
  },
  {
    youtubeId: 'cjyw0uB5u8A',
    uploadDate: '2026-12-09T03:00:00Z',
    duration: 'PT1M43S',
    title: same('La Loba'),
  },
  {
    youtubeId: 'tdFI7SqFq7M',
    uploadDate: '2026-12-07T01:00:00Z',
    duration: 'PT58S',
    title: same('Caminos de Guanajuato'),
  },
  {
    youtubeId: 't5EmuFV9nUs',
    uploadDate: '2026-12-06T18:00:00Z',
    duration: 'PT50S',
    title: same('Mejor Me Voy'),
  },
  {
    youtubeId: 'wBSU2DZPspc',
    uploadDate: '2026-12-06T01:00:00Z',
    duration: 'PT32S',
    title: same('Qué Chulada de Mujer'),
  },
  {
    youtubeId: 'dmuiGmzB1xM',
    uploadDate: '2026-12-05T18:00:00Z',
    duration: 'PT1M5S',
    title: same('Se Me Olvidó Otra Vez'),
  },
  {
    youtubeId: '37PugaeUrXk',
    uploadDate: '2026-12-04T03:00:00Z',
    duration: 'PT58S',
    title: same('Cruz de Olvido'),
  },
  {
    youtubeId: '36bMD0L2riI',
    uploadDate: '2026-12-02T03:00:00Z',
    duration: 'PT48S',
    title: same('Así Fue'),
  },
  {
    youtubeId: 'Nhb5zkiu6Xk',
    uploadDate: '2026-11-30T01:00:00Z',
    duration: 'PT48S',
    title: same('El Columpio'),
  },
  {
    youtubeId: 'nvYJIB8cjNE',
    uploadDate: '2026-11-29T18:00:00Z',
    duration: 'PT33S',
    title: same('Guadalajara'),
  },
  {
    youtubeId: 'de26RFWsTP0',
    uploadDate: '2026-11-28T23:00:00Z',
    duration: 'PT39S',
    title: same('El Sinaloense'),
  },
]

// Newest first. Timestamps share one format, so string order is time order;
// Array.prototype.sort is stable, so ties keep their listed order.
export function newestFirst<T extends { uploadDate: string }>(items: readonly T[]): T[] {
  return [...items].sort((a, b) => b.uploadDate.localeCompare(a.uploadDate))
}
