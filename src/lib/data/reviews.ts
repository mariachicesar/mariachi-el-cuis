import type { Locale } from '@/lib/i18n/locales'

/**
 * Real reviews from our Google Business Profile, copied word for word.
 *
 * Rules for editing this file:
 * - Never write, reword, or translate a review ourselves. `text` holds what the
 *   client wrote; a second language is only present when the client wrote in
 *   both, or when Google's own translation is used (then set `translated`).
 * - Names are shortened to first name + last initial.
 * - Do not add reviews written by band members, family, or our other businesses.
 * - When new reviews arrive, add them here and update GOOGLE_RATING below.
 */
export type Review = {
  id: string
  author: string
  /** Day the review was posted on Google (UTC), YYYY-MM-DD. */
  date: string
  text: Partial<Record<Locale, string>>
  /** Locale whose text is Google's machine translation, not the client's words. */
  translated?: Locale
  /**
   * City page slug (see cities.ts) where this client's event took place, taken
   * from the booking's address. Only set when the booking clearly matches.
   */
  city?: string
}

/** Rating and review count shown on our Google Business Profile on `asOf`. */
export const GOOGLE_RATING = { value: 5, count: 11, asOf: '2026-12-02' } as const

export const REVIEWS: Review[] = [
  {
    id: 'veronica-a',
    city: 'whittier',
    author: 'Veronica A.',
    date: '2026-10-14',
    text: {
      en: 'Mariachi El Cuis were amazing! They added the final touch to our mother’s 85th birthday celebration with all of their great music! Will definitely book them for our next event. Their booking was easy and great communication. Thank you 😊',
    },
  },
  {
    id: 'maria-p',
    author: 'Maria P.',
    date: '2026-11-13',
    text: {
      es: '¡Increíbles de principio a fin! Los contratamos para un cumpleaños y superaron todas nuestras expectativas. Llegaron puntuales, impecablemente vestidos y con una energía maravillosa. Las voces son espectaculares y su repertorio hizo que todos los invitados se pusieran a cantar. Totalmente recomendados.',
      en: 'Incredible from beginning to end! We hired them for a birthday party and they exceeded all our expectations. They arrived on time, impeccably dressed, and with wonderful energy. Their voices are spectacular, and their repertoire had all the guests singing along. Highly recommended.',
    },
    translated: 'en',
  },
  {
    id: 'ben-r',
    city: 'pico-rivera',
    author: 'Ben R.',
    date: '2026-11-09',
    text: { en: 'Very professional, on time and they knew every single song we requested' },
  },
  {
    id: 'azules-coffee',
    author: 'Azules Coffee',
    date: '2026-11-11',
    text: {
      en: 'One of the best mariachi bands! They have a mix of males and females and they’re super friendly and charismatic. Great energy! Will hire them again for all my events! Totally recommend!',
      es: 'Buscas un buen mariachi? Contrata a este mariachi. Totalmente los recomiendo! A todos mis invitados les encantó. Tocan muy bonito y me dieron el mejor precio. Los recomiendo muchísimo.',
    },
  },
  {
    id: 'pedro-g',
    city: 'inglewood',
    author: 'Pedro G.',
    date: '2026-11-28',
    text: {
      en: "Mariachi El Cuis made our daughter's birthday celebration extra special! We truly enjoyed their music and the festive atmosphere they brought to our family gathering. We wish them much success as they continue to grow and would highly recommend them to anyone looking to celebrate a special occasion with authentic mariachi music. ¡Muchísimas gracias y mucho éxito, Mariachi El Cuis!",
    },
  },
  {
    id: 'nadia-r',
    author: 'Nadia R.',
    date: '2026-11-23',
    text: {
      en: 'We had them over for my grandmas 70th birthday. They sang incredible. I definitely recommend . Will be contracting them in the future ! Thank you so much . We had a blast . Everyone enjoyed their company .',
    },
  },
  {
    id: 'maria-b',
    city: 'los-angeles',
    author: 'Maria B.',
    date: '2026-11-17',
    text: {
      en: 'We had an amazing experience with the mariachi! They were absolutely wonderful, professional, and incredibly talented. Their music created such a beautiful atmosphere and made our celebration even more special. They kept everyone entertained, brought so much energy, and truly made the occasion unforgettable. You can tell they love what they do, and it shows through their performance. I highly recommend them to anyone looking to make their event extra special. We will definitely be booking them again! 10/10! 🎺🎶❤️',
    },
  },
  {
    id: 'giselle-p',
    city: 'east-los-angeles',
    author: 'Giselle P.',
    date: '2026-10-14',
    text: {
      en: 'Super talented! They were amazing and brought a great atmosphere to the party. Highly recommend!',
    },
  },
  {
    id: 'sergio-m',
    author: 'Sergio M.',
    date: '2026-09-28',
    text: { en: 'Mariachi El Cuis…amazing! Book them for your next event' },
  },
]

/**
 * `count` reviews starting at `offset`, wrapping around the list, so each page
 * can show a different set without repeating a review on the same page.
 */
export function pickReviews(count: number, offset = 0): Review[] {
  const n = Math.min(Math.max(count, 0), REVIEWS.length)
  const start = ((offset % REVIEWS.length) + REVIEWS.length) % REVIEWS.length
  return Array.from({ length: n }, (_, i) => REVIEWS[(start + i) % REVIEWS.length]!)
}

/** Reviews from clients whose event was in the given city page's area. */
export function reviewsForCity(slug: string): Review[] {
  return REVIEWS.filter((r) => r.city === slug)
}

/**
 * The review text to show for a locale: the client's words in that language
 * when they exist, otherwise the language they wrote in. `isTranslation` is
 * true only when the returned text is Google's translation.
 */
export function reviewText(review: Review, locale: Locale): { text: string; isTranslation: boolean } {
  const other: Locale = locale === 'es' ? 'en' : 'es'
  const own = review.text[locale]
  if (own !== undefined) return { text: own, isTranslation: review.translated === locale }
  return { text: review.text[other] ?? '', isTranslation: false }
}
