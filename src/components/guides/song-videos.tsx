import { YoutubeVideoList } from '@/components/media/youtube-video-list'
import { videoById } from '@/lib/data/youtube-videos'
import type { Locale } from '@/lib/i18n/locales'

const LABEL: Record<Locale, string> = { es: 'Escucha estas canciones', en: 'Hear these songs' }

// Click-to-play performances of songs a guide names, used in guide MDX:
// <SongVideos ids={['h_rePtqVaW8']} locale="es" />
// An unknown id throws at build time (videoById), so a typo can't ship an empty block.
export function SongVideos({ ids, locale = 'es' }: { ids: string[]; locale?: Locale }) {
  return (
    <YoutubeVideoList
      videos={ids.map(videoById)}
      locale={locale}
      placement="guide"
      label={LABEL[locale]}
      className="mt-6 grid grid-cols-2 items-start gap-4 sm:grid-cols-3"
    />
  )
}
