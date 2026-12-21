import type { Locale } from '@/lib/i18n/locales'

const PLAY: Record<Locale, string> = { es: 'Reproducir', en: 'Play' }

// Screen-reader name of a click-to-play video button, in the page's language.
export function playLabel(title: string, locale: Locale): string {
  return `${PLAY[locale]}: ${title}`
}
