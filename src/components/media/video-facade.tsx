'use client'
import Image from 'next/image'
import { useState } from 'react'
import type { Locale } from '@/lib/i18n/locales'
import { playLabel } from '@/lib/video-label'
import { trackVideoPlay, videoTrackingId, type VideoPlacement } from '@/lib/video-tracking'

type VideoFacadeProps = (
  | { title: string; youtubeId: string; src?: never; poster?: never }
  | { title: string; src: string; poster: string; youtubeId?: never }
) & { locale: Locale; vertical?: boolean; placement?: VideoPlacement }

export function VideoFacade(props: VideoFacadeProps) {
  const { title } = props
  const [playing, setPlaying] = useState(false)
  // Shorts-style clips are 9:16; landscape clips keep the 16:9 default.
  const aspectCls = props.vertical ? 'aspect-[9/16]' : 'aspect-video'

  if (playing) {
    if (props.youtubeId) {
      return (
        <iframe
          className={`${aspectCls} w-full rounded-xl`}
          src={`https://www.youtube-nocookie.com/embed/${props.youtubeId}?autoplay=1`}
          title={title}
          allow="accelerated-download; autoplay; encrypted-media; picture-in-picture"
          allowFullScreen
        />
      )
    }
    return (
      <video
        className={`${aspectCls} w-full rounded-xl bg-charcoal-elevated`}
        src={props.src}
        poster={props.poster}
        controls
        autoPlay
      />
    )
  }

  const posterSrc = props.youtubeId
    ? `https://i.ytimg.com/vi/${props.youtubeId}/hqdefault.jpg`
    : props.poster

  return (
    <button
      type="button"
      onClick={() => {
        trackVideoPlay({ videoId: videoTrackingId(props), title, placement: props.placement ?? 'other' })
        setPlaying(true)
      }}
      className={`group relative flex ${aspectCls} w-full items-center justify-center rounded-xl bg-charcoal-elevated`}
      aria-label={playLabel(title, props.locale)}
    >
      {props.youtubeId ? (
        // YouTube thumbnail host isn't in remotePatterns; a raw img avoids
        // widening the image optimizer's allowlist for a facade poster.
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={posterSrc}
          alt=""
          className="absolute inset-0 h-full w-full rounded-xl object-cover opacity-70"
          loading="lazy"
        />
      ) : (
        <Image
          src={posterSrc!}
          alt=""
          fill
          unoptimized
          sizes="(max-width: 768px) 100vw, 768px"
          className="rounded-xl object-cover opacity-70"
        />
      )}
      <span className="relative rounded-full bg-burnished-gold px-5 py-3 font-semibold text-on-primary">
        ▶
      </span>
    </button>
  )
}
