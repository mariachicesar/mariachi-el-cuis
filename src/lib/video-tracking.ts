import { gtagEvent } from '@/lib/gtm'

// GA4-only `video_play` event, sent when a visitor clicks a video facade. Used to compare
// booking rates of visitors who watched a performance against those who didn't.
// Not a key event, not pushed to GTM/Meta, never imported into Google Ads.
export type VideoPlacement = 'book' | 'home' | 'guide' | 'media' | 'about' | 'other'

const sent = new Set<string>()

// Sends at most once per video per page; repeat clicks on the same video on the same page are
// ignored. Keyed by path too, because App Router link navigation keeps this module alive.
export function trackVideoPlay({
  videoId,
  title,
  placement,
}: {
  videoId: string
  title: string
  placement: VideoPlacement
}): void {
  if (typeof window === 'undefined') return
  const key = `${videoId}|${window.location.pathname}`
  if (sent.has(key)) return
  sent.add(key)
  gtagEvent('video_play', {
    video_id: videoId,
    video_title: title,
    placement,
    page_path: window.location.pathname,
  })
}

// GA4 id for a play: the YouTube id, else the clip's file name without extension.
export function videoTrackingId(video: { youtubeId?: string; src?: string }): string {
  if (video.youtubeId) return video.youtubeId
  const file = video.src?.split('/').pop() ?? ''
  return file.replace(/\.[^.]+$/, '')
}

// Test-only: clears the once-per-load memory.
export function resetVideoTracking(): void {
  sent.clear()
}
