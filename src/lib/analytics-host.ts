// Only the live site reports to GA4, GTM (and the Meta Pixel it loads) and
// Clarity. Local builds, e2e runs and Vercel previews used to report to the
// live properties: every e2e visit to /book/success counted as a booking
// (Dec 2026: 29 fake booking_confirmed + generate_lead from localhost).
const ANALYTICS_HOSTS = new Set(['mariachielcuis.com', 'www.mariachielcuis.com'])

export function isAnalyticsHost(hostname: string): boolean {
  return ANALYTICS_HOSTS.has(hostname.toLowerCase())
}
