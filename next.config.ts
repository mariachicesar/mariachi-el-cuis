import type { NextConfig } from 'next'
import createMDX from '@next/mdx'

// "Conversions API with Meta": a Meta-managed server connection, switched on
// for pixel 1095881046227137 in Events Manager. The pixel's config script
// (connect.facebook.net/signals/config/<pixel id>) POSTs a server-side copy of
// each event to these two Meta-run endpoints. While they were blocked, Events
// Manager reported the server receiving 168 fewer PageView events than the
// pixel in 7 days (diagnostic detected 2026-12-01).
//
// The names are machine-generated and may change. If Events Manager shows the
// coverage diagnostic again, check the browser console for new blocked hosts
// and update this list. Keep exact hosts only: never allow *.on.aws or
// *.cloud.run, where anyone can host a server.
const META_CAPI_HOSTS = [
  'https://dv-c3e594c6d429469e90b54478358619c3.ecs.us-east-1.on.aws',
  'https://n2n5o3nlb661.cloud.run',
]

const securityHeaders = [
  { key: 'Strict-Transport-Security', value: 'max-age=63072000; includeSubDomains; preload' },
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
  {
    key: 'Content-Security-Policy',
    value: [
      "default-src 'self'",
      "base-uri 'self'",
      "form-action 'self'",
      "frame-ancestors 'self'",
      "img-src 'self' data: https://i.ytimg.com https://mariachiassets.s3.us-west-1.amazonaws.com https://www.googletagmanager.com https://*.google-analytics.com https://analytics.google.com https://*.analytics.google.com https://*.g.doubleclick.net https://www.facebook.com https://*.clarity.ms https://c.bing.com",
      "media-src 'self' https://mariachiassets.s3.us-west-1.amazonaws.com",
      "font-src 'self' data:",
      "style-src 'self' 'unsafe-inline'",
      // news.google.com: Google's preferred-sources publisher library + its dialog.
      // googletagmanager.com: Google tag (gtag.js) + Tag Manager, which injects
      //   the Meta Pixel from connect.facebook.net; the pixel reports events via
      //   image beacons to www.facebook.com/tr (covered by img-src above).
      // clarity.ms: Microsoft Clarity analytics; c.bing.com is its tracking pixel.
      "script-src 'self' 'unsafe-inline' https://news.google.com https://www.googletagmanager.com https://connect.facebook.net https://*.clarity.ms" + (process.env.NODE_ENV === 'development' ? " 'unsafe-eval'" : ''),
      // GA4 collects via *.google-analytics.com, (*.)analytics.google.com and
      //   stats.g.doubleclick.net (Google's documented CSP for gtag.js).
      "connect-src 'self' https://news.google.com https://www.google.com https://*.google-analytics.com https://analytics.google.com https://*.analytics.google.com https://stats.g.doubleclick.net https://www.googletagmanager.com https://connect.facebook.net https://www.facebook.com https://*.clarity.ms " + META_CAPI_HOSTS.join(' '),
      "frame-src https://www.youtube-nocookie.com https://news.google.com",
      "object-src 'none'",
    ].join('; '),
  },
]

const nextConfig: NextConfig = {
  reactStrictMode: true,
  pageExtensions: ['ts', 'tsx', 'mdx'],
  // Serve image files as they are, with no Vercel resizing. The account ran out
  // of its image-optimization allowance (Dec 2026) and Vercel answered every
  // uncached size with 402, so musician photos on /book and the package flyers
  // on /services showed as broken. The sources are already compressed WebP
  // (mostly 30-150 KB), so nothing on the site should depend on that allowance.
  images: { unoptimized: true },
  async redirects() {
    // Musician pages used instrument slugs until the member cards landed; they
    // now use first names. Google still has the old URLs, which returned 404
    // (Search Console, 2026-12-28). The role-to-person mapping isn't one to
    // one (two trumpets), so send them all to the musicians page.
    const oldMusicianSlugs = 'violin|trompeta|guitarron|vihuela|voz-y-guitarra'
    return [
      { source: `/about/:slug(${oldMusicianSlugs})`, destination: '/about', permanent: true },
      { source: `/en/about/:slug(${oldMusicianSlugs})`, destination: '/en/about', permanent: true },
    ]
  },
  async headers() {
    return [
      { source: '/:path*', headers: securityHeaders },
      // Link-only pages (restaurant pitch, QR-code /links): noindex at the HTTP level too, so it holds
      // even for crawlers that skip the <meta name="robots"> tag. Not
      // Disallowed in robots.txt on purpose: a blocked crawler can't see the
      // noindex and may still list the bare URL if someone links to it.
      ...['/restaurantes', '/en/restaurantes', '/links', '/en/links'].map((source) => ({
        source,
        headers: [{ key: 'X-Robots-Tag', value: 'noindex, nofollow, noarchive' }],
      })),
    ]
  },
}

const withMDX = createMDX({})
export default withMDX(nextConfig)
