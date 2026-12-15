import { env } from '@/lib/env'

// Send from a real, monitored address (booking@ forwards to the owner's inbox)
// rather than noreply@ — spam filters penalise no-reply senders.
// Resend requires a `from` like `Name <email@domain.com>`. Deriving the domain
// from the site URL breaks in local dev (hostname is `localhost`, which is not a
// valid email domain), so fall back to Resend's verified shared test sender.
function emailFrom(): string {
  const name = 'Mariachi El Cuis'
  try {
    const host = new URL(env.NEXT_PUBLIC_SITE_URL).hostname
    if (host.includes('.') && !host.endsWith('.local')) {
      return `${name} <booking@${host.replace(/^www\./, '')}>`
    }
  } catch {
    // fall through to the test sender
  }
  return `${name} <onboarding@resend.dev>`
}

export const siteConfig = {
  name: 'Mariachi El Cuis',
  url: env.NEXT_PUBLIC_SITE_URL,
  emailFrom: emailFrom(),
  phoneDisplay: '(626) 922-0091',
  phoneTel: '+16269220091',
  email: 'booking@mariachielcuis.com',
  whatsappUrl: 'https://wa.me/16269220091',
  baseZip: '90011',
  baseLat: 34.0074,
  baseLng: -118.2587,
  serviceCountyLabel: { es: 'Condado de Los Ángeles', en: 'Los Angeles County' },
  // TODO: owner — confirm the exact legal name used on contract countersignatures.
  ownerLegalName: 'Mariachi El Cuis',
  youtubeUrl: 'https://www.youtube.com/@mariachielcuis',
  instagramUrl: 'https://www.instagram.com/mariachielcuis',
  facebookUrl: 'https://www.facebook.com/profile.php?id=61594009573154',
  tiktokUrl: 'https://www.tiktok.com/@mariachielcuis',
  gigsaladUrl: 'https://www.gigsalad.com/mariachi_el_cuis_los_angeles',
  yelpUrl: 'https://www.yelp.com/biz/mariachi-el-cuis-los-angeles',
  googleMapsUrl: 'https://maps.app.goo.gl/VhhZW7WD6PhAT546A',
  // Opens the "write a review" dialog on our Google Business Profile directly.
  googleReviewUrl: 'https://g.page/r/CRsrQJSvdFsUEBM/review',
} as const
