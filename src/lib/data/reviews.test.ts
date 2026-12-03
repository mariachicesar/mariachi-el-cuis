import { describe, expect, it } from 'vitest'
import { GOOGLE_RATING, REVIEWS, pickReviews, reviewText } from './reviews'

describe('REVIEWS', () => {
  it('has unique ids and at least one language of text per review', () => {
    expect(new Set(REVIEWS.map((r) => r.id)).size).toBe(REVIEWS.length)
    for (const r of REVIEWS) {
      expect((r.text.es ?? r.text.en ?? '').length).toBeGreaterThan(0)
      expect(r.date).toMatch(/^\d{4}-\d{2}-\d{2}$/)
    }
  })

  it('never shows more reviews than Google reports', () => {
    expect(REVIEWS.length).toBeLessThanOrEqual(GOOGLE_RATING.count)
  })
})

describe('pickReviews', () => {
  it('returns the requested number without repeats', () => {
    const picked = pickReviews(3, 2)
    expect(picked.map((r) => r.id)).toEqual(REVIEWS.slice(2, 5).map((r) => r.id))
  })

  it('wraps around the end of the list', () => {
    const picked = pickReviews(3, REVIEWS.length - 1)
    expect(picked.map((r) => r.id)).toEqual([REVIEWS.at(-1)!.id, REVIEWS[0]!.id, REVIEWS[1]!.id])
  })

  it('caps the count at the number of reviews', () => {
    const picked = pickReviews(REVIEWS.length + 5, 4)
    expect(new Set(picked.map((r) => r.id)).size).toBe(REVIEWS.length)
  })
})

describe('reviewText', () => {
  const spanishOnlyOriginal = REVIEWS.find((r) => r.id === 'maria-p')!
  const englishOnly = REVIEWS.find((r) => r.id === 'ben-r')!

  it("uses the client's own words in the page language when they exist", () => {
    expect(reviewText(spanishOnlyOriginal, 'es')).toEqual({
      text: spanishOnlyOriginal.text.es,
      isTranslation: false,
    })
  })

  it("flags Google's translation as a translation", () => {
    expect(reviewText(spanishOnlyOriginal, 'en').isTranslation).toBe(true)
  })

  it('falls back to the language the client wrote in', () => {
    expect(reviewText(englishOnly, 'es')).toEqual({ text: englishOnly.text.en, isTranslation: false })
  })
})
