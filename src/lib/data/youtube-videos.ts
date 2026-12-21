import type { Locale } from '@/lib/i18n/locales'

// Public videos on the El Cuis YouTube channel (UCmLUW223ra_Ridb7Ewh3qWQ).
// Source: ads-mcp `youtube_get_recent_videos` (limit 50) and `youtube_get_analytics`
// (LAST_90_DAYS, dimension video) pulled on RANKED_AT; each ID oEmbed-checked public.
// Refresh monthly: docs/seo/video-refresh.md.
//
// Ranking is by watch time (`watchMinutes90d`), not views: Shorts collect views from
// the swipe feed but are watched ~15-25 s, while full performances hold ~1 min.
// Videos missing from the analytics rows (top 25 by views) have 0 minutes.
//
// `uploadDate` is when the video went PUBLIC, as a UTC timestamp (for scheduled
// Shorts, the scheduled publishAt). `kind` is 'short' when YouTube serves the video
// at /shorts/<id> (vertical), else 'performance' (16:9).
// Only list a video once it is public; re-check each with oEmbed on refresh.
export type VideoKind = 'performance' | 'short'
export type Occasion = 'funeral' | 'wedding' | 'serenata' | 'party' | 'holiday' | 'religious'

export type YoutubeVideo = {
  youtubeId: string
  uploadDate: string
  duration: string
  kind: VideoKind
  title: Record<Locale, string>
  /** Unique per video (VideoObject JSON-LD): song, occasion, band, Los Angeles. */
  description: Record<Locale, string>
  watchMinutes90d: number
  avgViewSeconds: number
  occasions: Occasion[]
}

export const RANKED_AT = '2026-12-20'

const same = (t: string): Record<Locale, string> => ({ es: t, en: t })

// Newest first, as YouTube lists them.
export const YOUTUBE_LIBRARY: YoutubeVideo[] = [
  {
    youtubeId: 'fqyYxb20UWk',
    uploadDate: '2026-12-20T18:00:01Z',
    duration: 'PT45S',
    kind: 'short',
    title: same('Sonora y Sus Ojos Negros'),
    description: {
      es: 'Sonora y Sus Ojos Negros: clip en vivo de Mariachi El Cuis, mariachi de Los Ángeles para fiestas.',
      en: 'Sonora y Sus Ojos Negros: live clip of Mariachi El Cuis, a Los Angeles mariachi for parties.',
    },
    watchMinutes90d: 0,
    avgViewSeconds: 0,
    occasions: ['party'],
  },
  {
    youtubeId: 'NHD26suT6hE',
    uploadDate: '2026-12-20T01:00:08Z',
    duration: 'PT46S',
    kind: 'short',
    title: same('Suspiros'),
    description: {
      es: 'Suspiros: clip en vivo de Mariachi El Cuis, mariachi de Los Ángeles para serenatas.',
      en: 'Suspiros: live clip of Mariachi El Cuis, a Los Angeles mariachi for serenatas.',
    },
    watchMinutes90d: 0,
    avgViewSeconds: 0,
    occasions: ['serenata'],
  },
  {
    youtubeId: 'dZURKt5NdXA',
    uploadDate: '2026-12-19T18:00:21Z',
    duration: 'PT38S',
    kind: 'short',
    title: same('Una Pura y Dos con Sal'),
    description: {
      es: 'Una Pura y Dos con Sal: clip en vivo de Mariachi El Cuis, mariachi de Los Ángeles para posadas y fiestas de fin de año.',
      en: 'Una Pura y Dos con Sal: live clip of Mariachi El Cuis, a Los Angeles mariachi for posadas and year-end parties.',
    },
    watchMinutes90d: 0,
    avgViewSeconds: 0,
    occasions: ['holiday'],
  },
  {
    youtubeId: 'buohMjpngm0',
    uploadDate: '2026-12-18T03:00:00Z',
    duration: 'PT49S',
    kind: 'short',
    title: same('Renunciación'),
    description: {
      es: 'Renunciación: clip en vivo de Mariachi El Cuis, mariachi de Los Ángeles para serenatas.',
      en: 'Renunciación: live clip of Mariachi El Cuis, a Los Angeles mariachi for serenatas.',
    },
    watchMinutes90d: 0,
    avgViewSeconds: 0,
    occasions: ['serenata'],
  },
  {
    youtubeId: 'JamsYNXiyPU',
    uploadDate: '2026-12-16T03:00:38Z',
    duration: 'PT1M2S',
    kind: 'short',
    title: same('Entre Copa y Copa'),
    description: {
      es: 'Entre Copa y Copa: clip en vivo de Mariachi El Cuis, mariachi de Los Ángeles para posadas y fiestas de fin de año.',
      en: 'Entre Copa y Copa: live clip of Mariachi El Cuis, a Los Angeles mariachi for posadas and year-end parties.',
    },
    watchMinutes90d: 0,
    avgViewSeconds: 0,
    occasions: ['holiday'],
  },
  {
    youtubeId: 'JEOmIrJqqZ8',
    uploadDate: '2026-12-14T01:00:30Z',
    duration: 'PT53S',
    kind: 'short',
    title: same('Si Nos Dejan'),
    description: {
      es: 'Si Nos Dejan: clip en vivo de Mariachi El Cuis, mariachi de Los Ángeles para bodas.',
      en: 'Si Nos Dejan: live clip of Mariachi El Cuis, a Los Angeles mariachi for weddings.',
    },
    watchMinutes90d: 242,
    avgViewSeconds: 43,
    occasions: ['wedding'],
  },
  {
    youtubeId: 's3Go9MuC1_M',
    uploadDate: '2026-12-13T18:00:37Z',
    duration: 'PT53S',
    kind: 'short',
    title: same('Golpe Traidor'),
    description: {
      es: 'Golpe Traidor: clip en vivo de Mariachi El Cuis, mariachi de Los Ángeles para fiestas.',
      en: 'Golpe Traidor: live clip of Mariachi El Cuis, a Los Angeles mariachi for parties.',
    },
    watchMinutes90d: 0,
    avgViewSeconds: 0,
    occasions: ['party'],
  },
  {
    youtubeId: 'me9l8QU0koY',
    uploadDate: '2026-12-13T01:00:33Z',
    duration: 'PT42S',
    kind: 'short',
    title: same('Una Cruz de Madera'),
    description: {
      es: 'Una Cruz de Madera: clip en vivo de Mariachi El Cuis, mariachi de Los Ángeles para funerales y despedidas.',
      en: 'Una Cruz de Madera: live clip of Mariachi El Cuis, a Los Angeles mariachi for funerals and farewells.',
    },
    watchMinutes90d: 173,
    avgViewSeconds: 15,
    occasions: ['funeral'],
  },
  {
    youtubeId: 'Nrl5J8PWI1E',
    uploadDate: '2026-12-12T18:00:34Z',
    duration: 'PT1M38S',
    kind: 'short',
    title: same('La Diferencia'),
    description: {
      es: 'La Diferencia: clip en vivo de Mariachi El Cuis, mariachi de Los Ángeles para fiestas.',
      en: 'La Diferencia: live clip of Mariachi El Cuis, a Los Angeles mariachi for parties.',
    },
    watchMinutes90d: 0,
    avgViewSeconds: 0,
    occasions: ['party'],
  },
  {
    youtubeId: 'XYf3my6yv8E',
    uploadDate: '2026-12-11T03:00:22Z',
    duration: 'PT44S',
    kind: 'short',
    title: same('Puñales de Fuego'),
    description: {
      es: 'Puñales de Fuego: clip en vivo de Mariachi El Cuis, mariachi de Los Ángeles para fiestas.',
      en: 'Puñales de Fuego: live clip of Mariachi El Cuis, a Los Angeles mariachi for parties.',
    },
    watchMinutes90d: 0,
    avgViewSeconds: 0,
    occasions: ['party'],
  },
  {
    youtubeId: 'cjyw0uB5u8A',
    uploadDate: '2026-12-09T03:00:15Z',
    duration: 'PT1M43S',
    kind: 'short',
    title: same('La Loba'),
    description: {
      es: 'La Loba: clip en vivo de Mariachi El Cuis, mariachi de Los Ángeles para fiestas.',
      en: 'La Loba: live clip of Mariachi El Cuis, a Los Angeles mariachi for parties.',
    },
    watchMinutes90d: 0,
    avgViewSeconds: 0,
    occasions: ['party'],
  },
  {
    youtubeId: 'tdFI7SqFq7M',
    uploadDate: '2026-12-07T01:00:22Z',
    duration: 'PT58S',
    kind: 'performance',
    title: same('Caminos de Guanajuato'),
    description: {
      es: 'Caminos de Guanajuato: canción completa en vivo con Mariachi El Cuis, mariachi de Los Ángeles para fiestas.',
      en: 'Caminos de Guanajuato: full song performed live by Mariachi El Cuis, a Los Angeles mariachi for parties.',
    },
    watchMinutes90d: 0,
    avgViewSeconds: 0,
    occasions: ['party'],
  },
  {
    youtubeId: 't5EmuFV9nUs',
    uploadDate: '2026-12-06T18:00:25Z',
    duration: 'PT50S',
    kind: 'short',
    title: same('Mejor Me Voy'),
    description: {
      es: 'Mejor Me Voy: clip en vivo de Mariachi El Cuis, mariachi de Los Ángeles para fiestas.',
      en: 'Mejor Me Voy: live clip of Mariachi El Cuis, a Los Angeles mariachi for parties.',
    },
    watchMinutes90d: 0,
    avgViewSeconds: 0,
    occasions: ['party'],
  },
  {
    youtubeId: 'wBSU2DZPspc',
    uploadDate: '2026-12-06T01:00:08Z',
    duration: 'PT32S',
    kind: 'short',
    title: same('Qué Chulada de Mujer'),
    description: {
      es: 'Qué Chulada de Mujer: clip en vivo de Mariachi El Cuis, mariachi de Los Ángeles para serenatas.',
      en: 'Qué Chulada de Mujer: live clip of Mariachi El Cuis, a Los Angeles mariachi for serenatas.',
    },
    watchMinutes90d: 113,
    avgViewSeconds: 12,
    occasions: ['serenata'],
  },
  {
    youtubeId: 'dmuiGmzB1xM',
    uploadDate: '2026-12-05T18:00:23Z',
    duration: 'PT1M5S',
    kind: 'performance',
    title: same('Se Me Olvidó Otra Vez'),
    description: {
      es: 'Se Me Olvidó Otra Vez: canción completa en vivo con Mariachi El Cuis, mariachi de Los Ángeles para fiestas.',
      en: 'Se Me Olvidó Otra Vez: full song performed live by Mariachi El Cuis, a Los Angeles mariachi for parties.',
    },
    watchMinutes90d: 0,
    avgViewSeconds: 0,
    occasions: ['party'],
  },
  {
    youtubeId: '37PugaeUrXk',
    uploadDate: '2026-12-04T03:00:25Z',
    duration: 'PT58S',
    kind: 'short',
    title: same('Cruz de Olvido'),
    description: {
      es: 'Cruz de Olvido: clip en vivo de Mariachi El Cuis, mariachi de Los Ángeles para funerales y despedidas.',
      en: 'Cruz de Olvido: live clip of Mariachi El Cuis, a Los Angeles mariachi for funerals and farewells.',
    },
    watchMinutes90d: 227,
    avgViewSeconds: 15,
    occasions: ['funeral'],
  },
  {
    youtubeId: '36bMD0L2riI',
    uploadDate: '2026-12-02T03:00:28Z',
    duration: 'PT48S',
    kind: 'short',
    title: same('Así Fue'),
    description: {
      es: 'Así Fue: clip en vivo de Mariachi El Cuis, mariachi de Los Ángeles para serenatas.',
      en: 'Así Fue: live clip of Mariachi El Cuis, a Los Angeles mariachi for serenatas.',
    },
    watchMinutes90d: 0,
    avgViewSeconds: 0,
    occasions: ['serenata'],
  },
  {
    youtubeId: 'NRgTtAw9mwg',
    uploadDate: '2026-11-30T14:42:09Z',
    duration: 'PT2M12S',
    kind: 'short',
    title: same('Mi Virgen Ranchera'),
    description: {
      es: 'Mi Virgen Ranchera: clip en vivo de Mariachi El Cuis, mariachi de Los Ángeles para misas y celebraciones guadalupanas.',
      en: 'Mi Virgen Ranchera: live clip of Mariachi El Cuis, a Los Angeles mariachi for Masses and Guadalupe celebrations.',
    },
    watchMinutes90d: 0,
    avgViewSeconds: 0,
    occasions: ['religious'],
  },
  {
    youtubeId: 'QaL-58jce_Q',
    uploadDate: '2026-11-30T14:41:29Z',
    duration: 'PT3M32S',
    kind: 'performance',
    title: same('Dios Nunca Muere'),
    description: {
      es: 'Dios Nunca Muere: canción completa en vivo con Mariachi El Cuis, mariachi de Los Ángeles para funerales y despedidas.',
      en: 'Dios Nunca Muere: full song performed live by Mariachi El Cuis, a Los Angeles mariachi for funerals and farewells.',
    },
    watchMinutes90d: 0,
    avgViewSeconds: 0,
    occasions: ['funeral', 'religious'],
  },
  {
    youtubeId: 'YIdtHvYyB_0',
    uploadDate: '2026-11-30T14:40:41Z',
    duration: 'PT2M27S',
    kind: 'performance',
    title: same('Ofrenda Guadalupana'),
    description: {
      es: 'Ofrenda Guadalupana: canción completa en vivo con Mariachi El Cuis, mariachi de Los Ángeles para misas y celebraciones guadalupanas.',
      en: 'Ofrenda Guadalupana: full song performed live by Mariachi El Cuis, a Los Angeles mariachi for Masses and Guadalupe celebrations.',
    },
    watchMinutes90d: 0,
    avgViewSeconds: 0,
    occasions: ['religious'],
  },
  {
    youtubeId: 'V4TtnqTiRzI',
    uploadDate: '2026-11-30T14:39:36Z',
    duration: 'PT2M50S',
    kind: 'performance',
    title: same('Despierta'),
    description: {
      es: 'Despierta: canción completa en vivo con Mariachi El Cuis, mariachi de Los Ángeles para misas y celebraciones guadalupanas.',
      en: 'Despierta: full song performed live by Mariachi El Cuis, a Los Angeles mariachi for Masses and Guadalupe celebrations.',
    },
    watchMinutes90d: 0,
    avgViewSeconds: 0,
    occasions: ['religious'],
  },
  {
    youtubeId: 'r0-w1lU6ZaU',
    uploadDate: '2026-11-30T14:38:22Z',
    duration: 'PT2M27S',
    kind: 'performance',
    title: same('Mi Cariñito'),
    description: {
      es: 'Mi Cariñito: canción completa en vivo con Mariachi El Cuis, mariachi de Los Ángeles para serenatas.',
      en: 'Mi Cariñito: full song performed live by Mariachi El Cuis, a Los Angeles mariachi for serenatas.',
    },
    watchMinutes90d: 0,
    avgViewSeconds: 0,
    occasions: ['serenata'],
  },
  {
    youtubeId: 'VnInwLWt9LU',
    uploadDate: '2026-11-30T14:37:25Z',
    duration: 'PT2M10S',
    kind: 'performance',
    title: same('La Guadalupana'),
    description: {
      es: 'La Guadalupana: canción completa en vivo con Mariachi El Cuis, mariachi de Los Ángeles para misas y celebraciones guadalupanas.',
      en: 'La Guadalupana: full song performed live by Mariachi El Cuis, a Los Angeles mariachi for Masses and Guadalupe celebrations.',
    },
    watchMinutes90d: 0,
    avgViewSeconds: 0,
    occasions: ['religious'],
  },
  {
    youtubeId: 'ZWFcpb8FHzY',
    uploadDate: '2026-11-30T14:36:20Z',
    duration: 'PT3M6S',
    kind: 'performance',
    title: same('Canto a la Madre'),
    description: {
      es: 'Canto a la Madre: canción completa en vivo con Mariachi El Cuis, mariachi de Los Ángeles para serenatas.',
      en: 'Canto a la Madre: full song performed live by Mariachi El Cuis, a Los Angeles mariachi for serenatas.',
    },
    watchMinutes90d: 0,
    avgViewSeconds: 0,
    occasions: ['serenata'],
  },
  {
    youtubeId: 'TWHL3b_SGNo',
    uploadDate: '2026-11-30T14:34:56Z',
    duration: 'PT2M22S',
    kind: 'performance',
    title: same('Morir de Amor'),
    description: {
      es: 'Morir de Amor: canción completa en vivo con Mariachi El Cuis, mariachi de Los Ángeles para serenatas.',
      en: 'Morir de Amor: full song performed live by Mariachi El Cuis, a Los Angeles mariachi for serenatas.',
    },
    watchMinutes90d: 0,
    avgViewSeconds: 0,
    occasions: ['serenata'],
  },
  {
    youtubeId: 'VdrmbPWFlcI',
    uploadDate: '2026-11-30T14:33:14Z',
    duration: 'PT1M9S',
    kind: 'performance',
    title: same('Paloma Blanca'),
    description: {
      es: 'Paloma Blanca: canción completa en vivo con Mariachi El Cuis, mariachi de Los Ángeles para misas y celebraciones guadalupanas.',
      en: 'Paloma Blanca: full song performed live by Mariachi El Cuis, a Los Angeles mariachi for Masses and Guadalupe celebrations.',
    },
    watchMinutes90d: 0,
    avgViewSeconds: 0,
    occasions: ['religious'],
  },
  {
    youtubeId: 'WVciocaK12A',
    uploadDate: '2026-11-30T14:31:07Z',
    duration: 'PT1M32S',
    kind: 'performance',
    title: same('Amor de Madre'),
    description: {
      es: 'Amor de Madre: canción completa en vivo con Mariachi El Cuis, mariachi de Los Ángeles para funerales y despedidas.',
      en: 'Amor de Madre: full song performed live by Mariachi El Cuis, a Los Angeles mariachi for funerals and farewells.',
    },
    watchMinutes90d: 0,
    avgViewSeconds: 0,
    occasions: ['funeral', 'serenata'],
  },
  {
    youtubeId: 'Nhb5zkiu6Xk',
    uploadDate: '2026-11-30T01:00:24Z',
    duration: 'PT48S',
    kind: 'short',
    title: same('El Columpio'),
    description: {
      es: 'El Columpio: clip en vivo de Mariachi El Cuis, mariachi de Los Ángeles para fiestas.',
      en: 'El Columpio: live clip of Mariachi El Cuis, a Los Angeles mariachi for parties.',
    },
    watchMinutes90d: 325,
    avgViewSeconds: 28,
    occasions: ['party'],
  },
  {
    youtubeId: 'nvYJIB8cjNE',
    uploadDate: '2026-11-29T18:00:17Z',
    duration: 'PT33S',
    kind: 'short',
    title: same('Guadalajara'),
    description: {
      es: 'Guadalajara: clip en vivo de Mariachi El Cuis, mariachi de Los Ángeles para fiestas.',
      en: 'Guadalajara: live clip of Mariachi El Cuis, a Los Angeles mariachi for parties.',
    },
    watchMinutes90d: 184,
    avgViewSeconds: 19,
    occasions: ['party'],
  },
  {
    youtubeId: 'de26RFWsTP0',
    uploadDate: '2026-11-28T23:00:19Z',
    duration: 'PT39S',
    kind: 'short',
    title: same('El Sinaloense'),
    description: {
      es: 'El Sinaloense: clip en vivo de Mariachi El Cuis, mariachi de Los Ángeles para fiestas.',
      en: 'El Sinaloense: live clip of Mariachi El Cuis, a Los Angeles mariachi for parties.',
    },
    watchMinutes90d: 246,
    avgViewSeconds: 22,
    occasions: ['party'],
  },
  {
    youtubeId: '-8gr3MJuuJI',
    uploadDate: '2026-11-28T18:00:29Z',
    duration: 'PT1M6S',
    kind: 'short',
    title: same('Hermoso Cariño'),
    description: {
      es: 'Hermoso Cariño: clip en vivo de Mariachi El Cuis, mariachi de Los Ángeles para serenatas.',
      en: 'Hermoso Cariño: live clip of Mariachi El Cuis, a Los Angeles mariachi for serenatas.',
    },
    watchMinutes90d: 0,
    avgViewSeconds: 0,
    occasions: ['serenata'],
  },
  {
    youtubeId: 'noFZZwr2pNg',
    uploadDate: '2026-11-28T03:00:18Z',
    duration: 'PT1M16S',
    kind: 'short',
    title: same('Las Alazanas'),
    description: {
      es: 'Las Alazanas: clip en vivo de Mariachi El Cuis, mariachi de Los Ángeles para fiestas.',
      en: 'Las Alazanas: live clip of Mariachi El Cuis, a Los Angeles mariachi for parties.',
    },
    watchMinutes90d: 0,
    avgViewSeconds: 0,
    occasions: ['party'],
  },
  {
    youtubeId: 'xe778t0Nem4',
    uploadDate: '2026-11-22T18:00:00Z',
    duration: 'PT47S',
    kind: 'short',
    title: same('El Pávido Návido'),
    description: {
      es: 'El Pávido Návido: clip en vivo de Mariachi El Cuis, mariachi de Los Ángeles para fiestas.',
      en: 'El Pávido Návido: live clip of Mariachi El Cuis, a Los Angeles mariachi for parties.',
    },
    watchMinutes90d: 0,
    avgViewSeconds: 0,
    occasions: ['party'],
  },
  {
    youtubeId: '4_lLO0kZfI0',
    uploadDate: '2026-11-21T23:00:05Z',
    duration: 'PT1M3S',
    kind: 'short',
    title: same('Cielito Lindo Huasteco'),
    description: {
      es: 'Cielito Lindo Huasteco: clip en vivo de Mariachi El Cuis, mariachi de Los Ángeles para fiestas.',
      en: 'Cielito Lindo Huasteco: live clip of Mariachi El Cuis, a Los Angeles mariachi for parties.',
    },
    watchMinutes90d: 0,
    avgViewSeconds: 0,
    occasions: ['party'],
  },
  {
    youtubeId: 'CeZHqqzgnvk',
    uploadDate: '2026-11-21T18:00:00Z',
    duration: 'PT40S',
    kind: 'short',
    title: same('Caminos de Michoacán'),
    description: {
      es: 'Caminos de Michoacán: clip en vivo de Mariachi El Cuis, mariachi de Los Ángeles para fiestas.',
      en: 'Caminos de Michoacán: live clip of Mariachi El Cuis, a Los Angeles mariachi for parties.',
    },
    watchMinutes90d: 193,
    avgViewSeconds: 19,
    occasions: ['party'],
  },
  {
    youtubeId: '5h2CWX0TCrw',
    uploadDate: '2026-11-21T02:00:00Z',
    duration: 'PT53S',
    kind: 'short',
    title: same('La Puerta Negra'),
    description: {
      es: 'La Puerta Negra: clip en vivo de Mariachi El Cuis, mariachi de Los Ángeles para fiestas.',
      en: 'La Puerta Negra: live clip of Mariachi El Cuis, a Los Angeles mariachi for parties.',
    },
    watchMinutes90d: 294,
    avgViewSeconds: 25,
    occasions: ['party'],
  },
  {
    youtubeId: 'VddWJXnkNjQ',
    uploadDate: '2026-11-20T02:00:00Z',
    duration: 'PT44S',
    kind: 'short',
    title: same('Gema'),
    description: {
      es: 'Gema: clip en vivo de Mariachi El Cuis, mariachi de Los Ángeles para funerales y despedidas.',
      en: 'Gema: live clip of Mariachi El Cuis, a Los Angeles mariachi for funerals and farewells.',
    },
    watchMinutes90d: 219,
    avgViewSeconds: 17,
    occasions: ['funeral', 'serenata'],
  },
  {
    youtubeId: 'nsDyVh7FxC8',
    uploadDate: '2026-11-19T02:00:00Z',
    duration: 'PT45S',
    kind: 'short',
    title: same('Las Golondrinas'),
    description: {
      es: 'Las Golondrinas: clip en vivo de Mariachi El Cuis, mariachi de Los Ángeles para funerales y despedidas.',
      en: 'Las Golondrinas: live clip of Mariachi El Cuis, a Los Angeles mariachi for funerals and farewells.',
    },
    watchMinutes90d: 276,
    avgViewSeconds: 20,
    occasions: ['funeral'],
  },
  {
    youtubeId: 'nHDN7xNwFSI',
    uploadDate: '2026-11-18T02:00:17Z',
    duration: 'PT26S',
    kind: 'short',
    title: same('El Tenampa'),
    description: {
      es: 'El Tenampa: clip en vivo de Mariachi El Cuis, mariachi de Los Ángeles para fiestas.',
      en: 'El Tenampa: live clip of Mariachi El Cuis, a Los Angeles mariachi for parties.',
    },
    watchMinutes90d: 0,
    avgViewSeconds: 0,
    occasions: ['party'],
  },
  {
    youtubeId: 'ZGLlBID8ScQ',
    uploadDate: '2026-11-15T18:00:00Z',
    duration: 'PT44S',
    kind: 'short',
    title: same('Tragos Amargos'),
    description: {
      es: 'Tragos Amargos: clip en vivo de Mariachi El Cuis, mariachi de Los Ángeles para fiestas.',
      en: 'Tragos Amargos: live clip of Mariachi El Cuis, a Los Angeles mariachi for parties.',
    },
    watchMinutes90d: 248,
    avgViewSeconds: 26,
    occasions: ['party'],
  },
  {
    youtubeId: 'PZ1xFKiNMzE',
    uploadDate: '2026-11-14T23:00:00Z',
    duration: 'PT30S',
    kind: 'short',
    title: same('Un Puño de Tierra'),
    description: {
      es: 'Un Puño de Tierra: clip en vivo de Mariachi El Cuis, mariachi de Los Ángeles para funerales y despedidas.',
      en: 'Un Puño de Tierra: live clip of Mariachi El Cuis, a Los Angeles mariachi for funerals and farewells.',
    },
    watchMinutes90d: 197,
    avgViewSeconds: 20,
    occasions: ['funeral'],
  },
  {
    youtubeId: 'Db0zaVkKfpE',
    uploadDate: '2026-11-14T18:00:00Z',
    duration: 'PT48S',
    kind: 'short',
    title: same('Un Rinconcito en el Cielo'),
    description: {
      es: 'Un Rinconcito en el Cielo: clip en vivo de Mariachi El Cuis, mariachi de Los Ángeles para funerales y despedidas.',
      en: 'Un Rinconcito en el Cielo: live clip of Mariachi El Cuis, a Los Angeles mariachi for funerals and farewells.',
    },
    watchMinutes90d: 0,
    avgViewSeconds: 0,
    occasions: ['funeral'],
  },
  {
    youtubeId: 'Qp-NVJrSfaU',
    uploadDate: '2026-11-13T03:00:00Z',
    duration: 'PT29S',
    kind: 'short',
    title: same('Hasta Que Te Conocí'),
    description: {
      es: 'Hasta Que Te Conocí: clip en vivo de Mariachi El Cuis, mariachi de Los Ángeles para bodas.',
      en: 'Hasta Que Te Conocí: live clip of Mariachi El Cuis, a Los Angeles mariachi for weddings.',
    },
    watchMinutes90d: 176,
    avgViewSeconds: 16,
    occasions: ['wedding', 'serenata'],
  },
  {
    youtubeId: 'p7hV4JBGg9k',
    uploadDate: '2026-11-11T05:43:34Z',
    duration: 'PT44S',
    kind: 'short',
    title: same('Por las Calles de Chihuahua'),
    description: {
      es: 'Por las Calles de Chihuahua: clip en vivo de Mariachi El Cuis, mariachi de Los Ángeles para fiestas.',
      en: 'Por las Calles de Chihuahua: live clip of Mariachi El Cuis, a Los Angeles mariachi for parties.',
    },
    watchMinutes90d: 264,
    avgViewSeconds: 26,
    occasions: ['party'],
  },
  {
    youtubeId: 'GkfZTlHXAYM',
    uploadDate: '2026-11-11T05:42:50Z',
    duration: 'PT45S',
    kind: 'short',
    title: same('Échame a Mí la Culpa'),
    description: {
      es: 'Échame a Mí la Culpa: clip en vivo de Mariachi El Cuis, mariachi de Los Ángeles para fiestas.',
      en: 'Échame a Mí la Culpa: live clip of Mariachi El Cuis, a Los Angeles mariachi for parties.',
    },
    watchMinutes90d: 0,
    avgViewSeconds: 0,
    occasions: ['party'],
  },
  {
    youtubeId: 'alaFU0qaajc',
    uploadDate: '2026-11-11T05:41:46Z',
    duration: 'PT33S',
    kind: 'short',
    title: same('Cuatro Copas'),
    description: {
      es: 'Cuatro Copas: clip en vivo de Mariachi El Cuis, mariachi de Los Ángeles para fiestas.',
      en: 'Cuatro Copas: live clip of Mariachi El Cuis, a Los Angeles mariachi for parties.',
    },
    watchMinutes90d: 0,
    avgViewSeconds: 0,
    occasions: ['party'],
  },
  {
    youtubeId: 'TBxv7elQDwI',
    uploadDate: '2026-11-11T05:40:32Z',
    duration: 'PT41S',
    kind: 'short',
    title: same('Llorar'),
    description: {
      es: 'Llorar: clip en vivo de Mariachi El Cuis, mariachi de Los Ángeles para fiestas.',
      en: 'Llorar: live clip of Mariachi El Cuis, a Los Angeles mariachi for parties.',
    },
    watchMinutes90d: 0,
    avgViewSeconds: 0,
    occasions: ['party'],
  },
  {
    youtubeId: 'pZVQx2de3lA',
    uploadDate: '2026-11-06T08:00:39Z',
    duration: 'PT52S',
    kind: 'short',
    title: same('Suavecito'),
    description: {
      es: 'Suavecito: clip en vivo de Mariachi El Cuis, mariachi de Los Ángeles para fiestas.',
      en: 'Suavecito: live clip of Mariachi El Cuis, a Los Angeles mariachi for parties.',
    },
    watchMinutes90d: 207,
    avgViewSeconds: 18,
    occasions: ['party'],
  },
  {
    youtubeId: 'rJC-2ytGOxk',
    uploadDate: '2026-11-06T18:20:31Z',
    duration: 'PT4M39S',
    kind: 'performance',
    title: same('Amor Eterno'),
    description: {
      es: 'Amor Eterno: canción completa en vivo con Mariachi El Cuis, mariachi de Los Ángeles para funerales y despedidas.',
      en: 'Amor Eterno: full song performed live by Mariachi El Cuis, a Los Angeles mariachi for funerals and farewells.',
    },
    watchMinutes90d: 1380,
    avgViewSeconds: 70,
    occasions: ['funeral'],
  },
  {
    youtubeId: 'h_rePtqVaW8',
    uploadDate: '2026-11-06T18:21:06Z',
    duration: 'PT3M21S',
    kind: 'performance',
    title: same('Cruz de Olvido'),
    description: {
      es: 'Cruz de Olvido: canción completa en vivo con Mariachi El Cuis, mariachi de Los Ángeles para funerales y despedidas.',
      en: 'Cruz de Olvido: full song performed live by Mariachi El Cuis, a Los Angeles mariachi for funerals and farewells.',
    },
    watchMinutes90d: 1521,
    avgViewSeconds: 62,
    occasions: ['funeral'],
  },
  {
    youtubeId: 'HwTO785mxsM',
    uploadDate: '2026-11-06T18:18:56Z',
    duration: 'PT3M17S',
    kind: 'performance',
    title: same('Nadie Es Eterno'),
    description: {
      es: 'Nadie Es Eterno: canción completa en vivo con Mariachi El Cuis, mariachi de Los Ángeles para funerales y despedidas.',
      en: 'Nadie Es Eterno: full song performed live by Mariachi El Cuis, a Los Angeles mariachi for funerals and farewells.',
    },
    watchMinutes90d: 839,
    avgViewSeconds: 54,
    occasions: ['funeral'],
  },
  {
    youtubeId: 'Vta_d3326Y4',
    uploadDate: '2026-11-06T18:24:53Z',
    duration: 'PT2M53S',
    kind: 'performance',
    title: same('Cuando al Panteón (Cruz de Madera)'),
    description: {
      es: 'Cuando al Panteón (Cruz de Madera): canción completa en vivo con Mariachi El Cuis, mariachi de Los Ángeles para funerales y despedidas.',
      en: 'Cuando al Panteón (Cruz de Madera): full song performed live by Mariachi El Cuis, a Los Angeles mariachi for funerals and farewells.',
    },
    watchMinutes90d: 0,
    avgViewSeconds: 0,
    occasions: ['funeral'],
  },
  {
    youtubeId: '7B-O0NZEAsU',
    uploadDate: '2026-11-06T18:21:34Z',
    duration: 'PT3M9S',
    kind: 'performance',
    title: same('Cual Estrella'),
    description: {
      es: 'Cual Estrella: canción completa en vivo con Mariachi El Cuis, mariachi de Los Ángeles para funerales y despedidas.',
      en: 'Cual Estrella: full song performed live by Mariachi El Cuis, a Los Angeles mariachi for funerals and farewells.',
    },
    watchMinutes90d: 0,
    avgViewSeconds: 0,
    occasions: ['funeral'],
  },
  {
    youtubeId: 'hG_jpUssMl8',
    uploadDate: '2026-11-06T18:22:32Z',
    duration: 'PT3M15S',
    kind: 'performance',
    title: same('Cuando Dos Almas'),
    description: {
      es: 'Cuando Dos Almas: canción completa en vivo con Mariachi El Cuis, mariachi de Los Ángeles para bodas.',
      en: 'Cuando Dos Almas: full song performed live by Mariachi El Cuis, a Los Angeles mariachi for weddings.',
    },
    watchMinutes90d: 0,
    avgViewSeconds: 0,
    occasions: ['wedding'],
  },
]

const BY_ID = new Map(YOUTUBE_LIBRARY.map((v) => [v.youtubeId, v]))

export function videoById(id: string): YoutubeVideo {
  const v = BY_ID.get(id)
  if (!v) throw new Error(`Unknown YouTube video: ${id}`)
  return v
}

// Most minutes watched first; Array.prototype.sort is stable, so ties keep list order.
export function topByWatchTime(
  list: readonly YoutubeVideo[],
  n: number,
  kind?: VideoKind,
): YoutubeVideo[] {
  return list
    .filter((v) => kind === undefined || v.kind === kind)
    .sort((a, b) => b.watchMinutes90d - a.watchMinutes90d)
    .slice(0, n)
}

export function byOccasion(list: readonly YoutubeVideo[], occasion: Occasion): YoutubeVideo[] {
  return list.filter((v) => v.occasions.includes(occasion))
}

// What /media shows until it moves to watch-time order (shipped 2026-11-27,
// change-log batch 2; its 2026-12-25 read must not be disturbed).
// Full-length performances, most-viewed as of 2026-11-27.
export const YOUTUBE_PERFORMANCES: YoutubeVideo[] = [
  'rJC-2ytGOxk',
  'h_rePtqVaW8',
  'HwTO785mxsM',
  'Vta_d3326Y4',
  '7B-O0NZEAsU',
  'hG_jpUssMl8',
].map(videoById)

// Vertical Shorts, most-viewed as of 2026-11-27.
export const YOUTUBE_SHORTS: YoutubeVideo[] = [
  'Qp-NVJrSfaU',
  'PZ1xFKiNMzE',
  'nsDyVh7FxC8',
  'VddWJXnkNjQ',
  '5h2CWX0TCrw',
  'CeZHqqzgnvk',
  'ZGLlBID8ScQ',
  'p7hV4JBGg9k',
  'pZVQx2de3lA',
  'Db0zaVkKfpE',
  'alaFU0qaajc',
  'xe778t0Nem4',
].map(videoById)

// Newest first. Timestamps share one format, so string order is time order;
// Array.prototype.sort is stable, so ties keep their listed order.
export function newestFirst<T extends { uploadDate: string }>(items: readonly T[]): T[] {
  return [...items].sort((a, b) => b.uploadDate.localeCompare(a.uploadDate))
}
