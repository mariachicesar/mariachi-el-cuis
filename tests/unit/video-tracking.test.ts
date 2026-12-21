import { beforeEach, describe, expect, it, vi } from 'vitest'
import { resetVideoTracking, trackVideoPlay, videoTrackingId } from '@/lib/video-tracking'

describe('trackVideoPlay', () => {
  const gtag = vi.fn()
  let dataLayer: unknown[]

  beforeEach(() => {
    gtag.mockReset()
    resetVideoTracking()
    dataLayer = []
    vi.stubGlobal('window', { gtag, dataLayer, location: { pathname: '/' } })
  })

  it('sends video_play to GA4 with id, title, placement and path', () => {
    trackVideoPlay({ videoId: 'h_rePtqVaW8', title: 'Cruz de Olvido', placement: 'book' })
    expect(gtag).toHaveBeenCalledWith('event', 'video_play', {
      video_id: 'h_rePtqVaW8',
      video_title: 'Cruz de Olvido',
      placement: 'book',
      page_path: '/',
    })
  })

  it('sends once per video per page load, separately per video', () => {
    trackVideoPlay({ videoId: 'a', title: 'A', placement: 'book' })
    trackVideoPlay({ videoId: 'a', title: 'A', placement: 'book' })
    trackVideoPlay({ videoId: 'b', title: 'B', placement: 'book' })
    expect(gtag).toHaveBeenCalledTimes(2)
  })

  it('sends again for the same video after navigating to another page', () => {
    trackVideoPlay({ videoId: 'h_rePtqVaW8', title: 'Cruz de Olvido', placement: 'home' })
    ;(window as unknown as { location: { pathname: string } }).location.pathname = '/en/book'
    trackVideoPlay({ videoId: 'h_rePtqVaW8', title: 'Cruz de Olvido', placement: 'book' })
    expect(gtag).toHaveBeenCalledTimes(2)
    expect(gtag).toHaveBeenLastCalledWith('event', 'video_play', expect.objectContaining({ placement: 'book' }))
  })

  it('never pushes a GTM {event} object', () => {
    trackVideoPlay({ videoId: 'a', title: 'A', placement: 'home' })
    expect(
      dataLayer.some((x) => typeof x === 'object' && x !== null && 'event' in x),
    ).toBe(false)
  })
})

describe('videoTrackingId', () => {
  it('uses the YouTube id when there is one', () => {
    expect(videoTrackingId({ youtubeId: 'h_rePtqVaW8' })).toBe('h_rePtqVaW8')
  })
  it('uses the clip file name without extension for self-hosted clips', () => {
    expect(
      videoTrackingId({ src: 'https://mariachiassets.s3.us-west-1.amazonaws.com/17anos_clip.mp4' }),
    ).toBe('17anos_clip')
  })
})
