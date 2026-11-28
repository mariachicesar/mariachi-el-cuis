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

// Full-length live performances (16:9), most-viewed first.
// Views 2026-11-27: 1,141 / 1,032 / 764 / 719 / 424 / 380.
export const YOUTUBE_PERFORMANCES: YoutubeVideo[] = [
  {
    youtubeId: 'rJC-2ytGOxk',
    uploadDate: '2026-11-06T18:20:31Z',
    duration: 'PT4M39S',
    title: same('Amor Eterno'),
  },
  {
    youtubeId: 'h_rePtqVaW8',
    uploadDate: '2026-11-06T18:21:06Z',
    duration: 'PT3M21S',
    title: same('Cruz de Olvido'),
  },
  {
    youtubeId: 'HwTO785mxsM',
    uploadDate: '2026-11-06T18:18:56Z',
    duration: 'PT3M17S',
    title: same('Nadie Es Eterno'),
  },
  {
    youtubeId: 'Vta_d3326Y4',
    uploadDate: '2026-11-06T18:24:53Z',
    duration: 'PT2M53S',
    title: same('Cuando al Panteón (Cruz de Madera)'),
  },
  {
    youtubeId: '7B-O0NZEAsU',
    uploadDate: '2026-11-06T18:21:34Z',
    duration: 'PT3M9S',
    title: same('Cual Estrella'),
  },
  {
    youtubeId: 'hG_jpUssMl8',
    uploadDate: '2026-11-06T18:22:32Z',
    duration: 'PT3M15S',
    title: same('Cuando Dos Almas'),
  },
]

// Vertical Shorts (9:16), most-viewed first. uploadDate = scheduled publishAt
// for scheduled Shorts, else the API publishedAt.
// Views 2026-11-27: 1,507 down to 708.
export const YOUTUBE_SHORTS: YoutubeVideo[] = [
  {
    youtubeId: 'Qp-NVJrSfaU',
    uploadDate: '2026-11-13T03:00:00Z',
    duration: 'PT29S',
    title: same('Hasta Que Te Conocí'),
  },
  {
    youtubeId: 'PZ1xFKiNMzE',
    uploadDate: '2026-11-14T23:00:00Z',
    duration: 'PT30S',
    title: same('Un Puño de Tierra'),
  },
  {
    youtubeId: 'nsDyVh7FxC8',
    uploadDate: '2026-11-19T02:00:00Z',
    duration: 'PT45S',
    title: same('Las Golondrinas'),
  },
  {
    youtubeId: 'VddWJXnkNjQ',
    uploadDate: '2026-11-20T02:00:00Z',
    duration: 'PT44S',
    title: same('Gema'),
  },
  {
    youtubeId: '5h2CWX0TCrw',
    uploadDate: '2026-11-21T02:00:00Z',
    duration: 'PT53S',
    title: same('La Puerta Negra'),
  },
  {
    youtubeId: 'CeZHqqzgnvk',
    uploadDate: '2026-11-21T18:00:00Z',
    duration: 'PT40S',
    title: same('Caminos de Michoacán'),
  },
  {
    youtubeId: 'ZGLlBID8ScQ',
    uploadDate: '2026-11-15T18:00:00Z',
    duration: 'PT44S',
    title: same('Tragos Amargos'),
  },
  {
    youtubeId: 'p7hV4JBGg9k',
    uploadDate: '2026-11-11T05:43:34Z',
    duration: 'PT44S',
    title: same('Por las Calles de Chihuahua'),
  },
  {
    youtubeId: 'pZVQx2de3lA',
    uploadDate: '2026-11-06T08:00:39Z',
    duration: 'PT52S',
    title: same('Suavecito'),
  },
  {
    youtubeId: 'Db0zaVkKfpE',
    uploadDate: '2026-11-14T18:00:00Z',
    duration: 'PT48S',
    title: same('Un Rinconcito en el Cielo'),
  },
  {
    youtubeId: 'alaFU0qaajc',
    uploadDate: '2026-11-11T05:41:46Z',
    duration: 'PT33S',
    title: same('Cuatro Copas'),
  },
  {
    youtubeId: 'xe778t0Nem4',
    uploadDate: '2026-11-22T18:00:00Z',
    duration: 'PT47S',
    title: same('El Pávido Návido'),
  },
]

// Newest first. Timestamps share one format, so string order is time order;
// Array.prototype.sort is stable, so ties keep their listed order.
export function newestFirst<T extends { uploadDate: string }>(items: readonly T[]): T[] {
  return [...items].sort((a, b) => b.uploadDate.localeCompare(a.uploadDate))
}
