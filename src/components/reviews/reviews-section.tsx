import { Star } from 'lucide-react'
import { Section } from '@/components/ui/section'
import { siteConfig } from '@/lib/config/site'
import { GOOGLE_RATING, pickReviews, reviewText, type Review } from '@/lib/data/reviews'
import type { Locale } from '@/lib/i18n/locales'

const COPY = {
  es: {
    heading: 'Lo que dicen nuestros clientes',
    stars: (n: number) => `${n} de 5 estrellas`,
    summary: (value: string, count: number) => `${value} en Google · ${count} reseñas`,
    source: 'Reseña en Google',
    translated: 'Traducido por Google',
    seeAll: 'Ver todas las reseñas en Google',
    dateLocale: 'es-US',
  },
  en: {
    heading: 'What our clients say',
    stars: (n: number) => `${n} out of 5 stars`,
    summary: (value: string, count: number) => `${value} on Google · ${count} reviews`,
    source: 'Google review',
    translated: 'Translated by Google',
    seeAll: 'Read all reviews on Google',
    dateLocale: 'en-US',
  },
} as const

function Stars({ label }: { label: string }) {
  return (
    <span role="img" aria-label={label} className="inline-flex gap-0.5 text-burnished-gold">
      {Array.from({ length: 5 }, (_, i) => (
        <Star key={i} className="h-4 w-4 fill-current" aria-hidden="true" />
      ))}
    </span>
  )
}

/**
 * Real Google reviews, shown as visible text with a link to the source.
 *
 * There is deliberately no review / aggregateRating JSON-LD here: Google does
 * not allow a business to mark up ratings about itself that were collected on
 * another site, and doing so risks a structured-data penalty.
 */
export function ReviewsSection({
  locale,
  count = 3,
  offset = 0,
  reviews: chosen,
  className = '',
}: {
  locale: Locale
  count?: number
  /** Start position in the review list, so pages can show different reviews. */
  offset?: number
  /** Exact reviews to show, in order (e.g. a city's own clients). Overrides count/offset. */
  reviews?: Review[]
  className?: string
}) {
  const t = COPY[locale]
  const reviews = chosen ?? pickReviews(count, offset)
  const monthYear = new Intl.DateTimeFormat(t.dateLocale, {
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  })

  return (
    <Section className={className}>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <h2 className="font-display text-2xl text-burnished-gold md:text-3xl">{t.heading}</h2>
        <p className="flex items-center gap-2 text-sm text-on-surface">
          <Stars label={t.stars(GOOGLE_RATING.value)} />
          {t.summary(GOOGLE_RATING.value.toFixed(1), GOOGLE_RATING.count)}
        </p>
      </div>

      <ul className="mt-8 grid gap-6 md:grid-cols-3">
        {reviews.map((review) => {
          const { text, isTranslation } = reviewText(review, locale)
          return (
            <li key={review.id}>
              <figure className="flex h-full flex-col rounded border border-charcoal-border bg-surface-container p-5">
                <Stars label={t.stars(5)} />
                <blockquote className="mt-3 flex-1 text-sm text-on-surface">
                  <p>{text}</p>
                </blockquote>
                <figcaption className="mt-4 text-sm">
                  <span className="font-semibold text-crema-white">{review.author}</span>
                  <span className="block text-muted-silver">
                    {t.source} · {monthYear.format(new Date(`${review.date}T00:00:00Z`))}
                    {isTranslation ? ` · ${t.translated}` : ''}
                  </span>
                </figcaption>
              </figure>
            </li>
          )
        })}
      </ul>

      <a
        href={siteConfig.googleMapsUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="mt-6 inline-block text-sm font-medium text-burnished-gold underline underline-offset-4 hover:no-underline"
      >
        {t.seeAll}
      </a>
    </Section>
  )
}
