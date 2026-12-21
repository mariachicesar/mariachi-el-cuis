import { VideoFacade } from '@/components/media/video-facade'
import { JsonLd } from '@/components/ui/json-ld'
import type { YoutubeVideo } from '@/lib/data/youtube-videos'
import type { Locale } from '@/lib/i18n/locales'
import { youtubeVideoObject } from '@/lib/seo/jsonld'
import type { VideoPlacement } from '@/lib/video-tracking'

// A labelled list of click-to-play YouTube videos with one VideoObject JSON-LD block
// per video (unique description each). No iframe loads until a visitor clicks.
export function YoutubeVideoList({
  videos,
  locale,
  placement,
  label,
  className = 'grid gap-6',
}: {
  videos: YoutubeVideo[]
  locale: Locale
  placement: VideoPlacement
  label: string
  className?: string
}) {
  return (
    <>
      {videos.map((v) => (
        <JsonLd
          key={`jsonld-${v.youtubeId}`}
          data={youtubeVideoObject({
            youtubeId: v.youtubeId,
            name: v.title[locale],
            description: v.description[locale],
            uploadDate: v.uploadDate,
            duration: v.duration,
          })}
        />
      ))}
      <ul aria-label={label} className={className}>
        {videos.map((v) => (
          <li key={v.youtubeId}>
            <VideoFacade locale={locale}
              youtubeId={v.youtubeId}
              title={v.title[locale]}
              vertical={v.kind === 'short'}
              placement={placement}
            />
            <h3 className="mt-2 font-display text-lg text-crema-white">{v.title[locale]}</h3>
          </li>
        ))}
      </ul>
    </>
  )
}
