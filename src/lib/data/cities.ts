import { siteConfig } from '@/lib/config/site'
import { haversineMiles } from '@/lib/geo/distance'

export type City = {
  slug: string
  name: string
  /** Spanish display name when it differs (e.g. "Valle de San Fernando"). */
  nameEs?: string
  lat: number
  lng: number
  neighborhoods: string[]
  blurb: { es: string; en: string }
  /**
   * Real gigs we played in this area (from the bookings calendar), shown as
   * proof on the page. Describe the event and the area only: never a client's
   * name, street address or private home details. Leave empty rather than
   * guess; a page without real gigs simply doesn't show the section.
   */
  recentGigs?: { es: string; en: string }[]
  /** Month range the recentGigs cover, shown next to the heading. */
  recentGigsPeriod?: { es: string; en: string }
}

export const CITIES: City[] = [
  {
    slug: 'huntington-park', name: 'Huntington Park', lat: 33.9819, lng: -118.2251,
    neighborhoods: ['Pacific Boulevard', 'Walnut Park'],
    blurb: {
      es: 'Tocamos en Huntington Park casi cada semana, desde salones sobre Pacific Boulevard hasta patios familiares en Walnut Park. Está a pocos minutos de nuestra base en el 90011.',
      en: 'We play Huntington Park nearly every week, from halls along Pacific Boulevard to backyard parties in Walnut Park. It is minutes from our 90011 home base.',
    },
  },
  {
    slug: 'boyle-heights', name: 'Boyle Heights', lat: 34.0339, lng: -118.2078,
    neighborhoods: ['Mariachi Plaza', 'Estrada Courts'],
    blurb: {
      es: 'Boyle Heights es el corazón del mariachi en Los Ángeles. Damos serenatas cerca de Mariachi Plaza y tocamos en misas de la Iglesia de la Soledad y fiestas familiares en todo el barrio.',
      en: 'Boyle Heights is the heart of mariachi in Los Angeles. We play serenatas near Mariachi Plaza and perform at church masses and family parties throughout the neighborhood.',
    },
    recentGigsPeriod: { es: 'septiembre a diciembre de 2026', en: 'September to December 2026' },
    recentGigs: [
      {
        es: 'Un velorio en la Iglesia de la Resurrección.',
        en: 'A wake (velorio) at Resurrection Church.',
      },
      {
        es: 'Una fiesta de 2 horas sobre Whittier Boulevard.',
        en: 'A 2-hour party on Whittier Boulevard.',
      },
    ],
  },
  {
    slug: 'east-los-angeles', name: 'East Los Angeles', lat: 34.0239, lng: -118.1720,
    neighborhoods: ['City Terrace', 'Belvedere'],
    blurb: {
      es: 'En East LA tocamos quinceañeras, bodas y aniversarios en salones sobre Whittier Boulevard y en casas de City Terrace y Belvedere.',
      en: 'In East LA we play quinceañeras, weddings, and anniversaries at halls along Whittier Boulevard and at homes in City Terrace and Belvedere.',
    },
    recentGigsPeriod: { es: 'septiembre a diciembre de 2026', en: 'September to December 2026' },
    recentGigs: [
      {
        es: 'Una fiesta familiar de noche en East LA (90022).',
        en: 'An evening family party in East LA (90022).',
      },
    ],
  },
  {
    slug: 'south-gate', name: 'South Gate', lat: 33.9547, lng: -118.2120,
    neighborhoods: ['Hollydale', 'South Gate Park'],
    blurb: {
      es: 'South Gate está dentro de nuestra zona sin recargo. Tocamos en South Gate Park, en salones de Tweedy Boulevard y en fiestas de Hollydale.',
      en: 'South Gate is inside our no-surcharge zone. We play South Gate Park, halls along Tweedy Boulevard, and parties in Hollydale.',
    },
  },
  {
    slug: 'downey', name: 'Downey', lat: 33.9401, lng: -118.1332,
    neighborhoods: ['Downtown Downey', 'Rancho Estates'],
    blurb: {
      es: 'Downey es una de nuestras ciudades más solicitadas para bodas y galas. Tocamos en hoteles cerca del centro y en recepciones familiares por todo Rancho Estates.',
      en: 'Downey is one of our most-requested cities for weddings and galas. We play hotels near downtown and family receptions across Rancho Estates.',
    },
  },
  {
    slug: 'bell', name: 'Bell', lat: 33.9775, lng: -118.1870,
    neighborhoods: ['Bell Gardens border', 'Atlantic Avenue'],
    blurb: {
      es: 'Bell está a un paso de nuestra base. Damos serenatas de cumpleaños y del Día de las Madres y tocamos en salones sobre Atlantic Avenue.',
      en: 'Bell is a short drive from our base. We play birthday and Mother\'s Day serenatas and perform at halls along Atlantic Avenue.',
    },
  },
  {
    slug: 'bell-gardens', name: 'Bell Gardens', lat: 33.9653, lng: -118.1514,
    neighborhoods: ['Ford Boulevard', 'Clara Street'],
    blurb: {
      es: 'En Bell Gardens tocamos quinceañeras y bautizos en salones sobre Eastern Avenue y fiestas en casas cerca de Ford Boulevard.',
      en: 'In Bell Gardens we play quinceañeras and baptism parties at halls along Eastern Avenue and at homes near Ford Boulevard.',
    },
  },
  {
    slug: 'cudahy', name: 'Cudahy', lat: 33.9611, lng: -118.1845,
    neighborhoods: ['Live Oak', 'Atlantic Avenue'],
    blurb: {
      es: 'Cudahy es una de las ciudades más compactas del condado y está en nuestra zona local. Tocamos serenatas a domicilio y fiestas de barrio durante todo el año.',
      en: 'Cudahy is one of the county\'s most compact cities and sits in our local zone. We play doorstep serenatas and block parties year-round.',
    },
  },
  {
    slug: 'maywood', name: 'Maywood', lat: 33.9867, lng: -118.1853,
    neighborhoods: ['Slauson Avenue', 'Heliotrope'],
    blurb: {
      es: 'Maywood está a menos de 15 minutos del 90011. Damos serenatas sorpresa y tocamos en aniversarios y bodas pequeñas.',
      en: 'Maywood is under 15 minutes from 90011. We play surprise serenatas and perform at anniversaries and small weddings.',
    },
  },
  {
    slug: 'lynwood', name: 'Lynwood', lat: 33.9303, lng: -118.2115,
    neighborhoods: ['Long Beach Boulevard', 'Century'],
    blurb: {
      es: 'En Lynwood tocamos misas panamericanas, quinceañeras y graduaciones en salones sobre Long Beach Boulevard.',
      en: 'In Lynwood we play Panamerican masses, quinceañeras, and graduations at halls along Long Beach Boulevard.',
    },
  },
  {
    slug: 'montebello', name: 'Montebello', lat: 34.0165, lng: -118.1137,
    neighborhoods: ['Montebello Town Center', 'Beverly Boulevard'],
    blurb: {
      es: 'Montebello es una parada habitual para bodas y galas corporativas. Tocamos en salones sobre Beverly Boulevard y en el Quiet Cannon.',
      en: 'Montebello is a regular stop for weddings and corporate galas. We play halls along Beverly Boulevard and the Quiet Cannon.',
    },
  },
  {
    slug: 'pico-rivera', name: 'Pico Rivera', lat: 33.9830, lng: -118.0967,
    neighborhoods: ['Rivera', 'Smith Park'],
    blurb: {
      es: 'En Pico Rivera tocamos aniversarios, bodas y fiestas familiares cerca de Smith Park y en salones sobre Whittier Boulevard.',
      en: 'In Pico Rivera we play anniversaries, weddings, and family parties near Smith Park and at halls along Whittier Boulevard.',
    },
    recentGigsPeriod: { es: 'septiembre a diciembre de 2026', en: 'September to December 2026' },
    recentGigs: [
      {
        es: 'Una fiesta de 2 horas en octubre.',
        en: 'A 2-hour party in October.',
      },
      {
        es: 'Una fiesta de 1 hora en noviembre.',
        en: 'A 1-hour party in November.',
      },
      {
        es: 'Una fiesta de 3 horas en diciembre.',
        en: 'A 3-hour party in December.',
      },
    ],
  },
  {
    slug: 'whittier', name: 'Whittier', lat: 33.9792, lng: -118.0328,
    neighborhoods: ['Uptown Whittier', 'East Whittier'],
    blurb: {
      es: 'Whittier está cerca del límite de nuestra zona de tarifa base. Tocamos bodas en Uptown Whittier y misas en las parroquias de la zona.',
      en: 'Whittier sits near the edge of our base-rate zone. We play weddings in Uptown Whittier and masses at parishes across the area.',
    },
    recentGigsPeriod: { es: 'septiembre a diciembre de 2026', en: 'September to December 2026' },
    recentGigs: [
      {
        es: 'El cumpleaños 85 de una mamá: 2 horas de mariachi en casa.',
        en: "A mother's 85th birthday: 2 hours of mariachi at home.",
      },
    ],
  },
  {
    slug: 'norwalk', name: 'Norwalk', lat: 33.9022, lng: -118.0817,
    neighborhoods: ['Norwalk Square', 'Studebaker'],
    blurb: {
      es: 'En Norwalk tocamos quinceañeras y bodas en salones cerca de Norwalk Square y recepciones familiares por toda la ciudad.',
      en: 'In Norwalk we play quinceañeras and weddings at halls near Norwalk Square and family receptions across the city.',
    },
  },
  {
    slug: 'commerce', name: 'Commerce', lat: 33.9950, lng: -118.1559,
    neighborhoods: ['The Citadel', 'Rosewood Park'],
    blurb: {
      es: 'Commerce está a minutos de nuestra base. Tocamos eventos corporativos cerca de los hoteles de la ciudad y fiestas familiares en Rosewood Park.',
      en: 'Commerce is minutes from our base. We play corporate events near the city\'s hotels and family parties at Rosewood Park.',
    },
  },
  {
    slug: 'los-angeles', name: 'Los Angeles', lat: 34.0074, lng: -118.2587,
    neighborhoods: ['Downtown', 'South LA', 'Historic South-Central'],
    blurb: {
      es: 'Tocamos en todo el centro, en South LA y en los barrios históricos alrededor de nuestra sede en el sur de Los Ángeles.',
      en: 'We play across Downtown, South LA, and the historic neighborhoods around our headquarters in South Los Angeles.',
    },
    recentGigsPeriod: { es: 'septiembre a diciembre de 2026', en: 'September to December 2026' },
    recentGigs: [
      {
        es: 'Una fiesta de cumpleaños de 2 horas en Playa del Rey.',
        en: 'A 2-hour birthday celebration in Playa del Rey.',
      },
      {
        es: 'Fiestas familiares en South LA, cerca de Exposition Park y de la calle 38.',
        en: 'Family parties in South LA, near Exposition Park and West 38th Street.',
      },
      {
        es: 'Una fiesta en Mid-City, cerca de Koreatown.',
        en: 'A party in Mid-City, near Koreatown.',
      },
      {
        es: 'Una fiesta en Hollywood Hills.',
        en: 'A party in the Hollywood Hills.',
      },
      {
        es: 'Una presentación en diciembre cerca de USC.',
        en: 'A December performance near USC.',
      },
    ],
  },
  {
    slug: 'beverly-hills', name: 'Beverly Hills', lat: 34.0736, lng: -118.4004,
    neighborhoods: ['Golden Triangle', 'The Flats', 'Trousdale Estates'],
    blurb: {
      es: 'En Beverly Hills tocamos bodas, cenas de gala y fiestas privadas en hoteles, restaurantes y residencias por todo el Golden Triangle y The Flats.',
      en: 'In Beverly Hills we play weddings, gala dinners, and private parties at hotels, restaurants, and residences across the Golden Triangle and The Flats.',
    },
  },
  {
    slug: 'west-hollywood', name: 'West Hollywood', lat: 34.0900, lng: -118.3617,
    neighborhoods: ['Sunset Strip', 'Santa Monica Boulevard', 'Design District'],
    blurb: {
      es: 'West Hollywood nos pide seguido para cumpleaños, aniversarios y eventos en restaurantes y terrazas sobre el Sunset Strip y Santa Monica Boulevard.',
      en: 'West Hollywood books us often for birthdays, anniversaries, and events at restaurants and terraces along the Sunset Strip and Santa Monica Boulevard.',
    },
  },
  {
    slug: 'hollywood', name: 'Hollywood', lat: 34.0928, lng: -118.3287,
    neighborhoods: ['Hollywood Boulevard', 'Hollywood Hills', 'Los Feliz border'],
    blurb: {
      es: 'En Hollywood tocamos estrenos, fiestas de producción y celebraciones privadas en venues sobre Hollywood Boulevard y casas en Hollywood Hills.',
      en: 'In Hollywood we play premieres, production parties, and private celebrations at venues along Hollywood Boulevard and homes in the Hollywood Hills.',
    },
  },
  {
    slug: 'pasadena', name: 'Pasadena', lat: 34.1478, lng: -118.1445,
    neighborhoods: ['Old Pasadena', 'Bungalow Heaven', 'Madison Heights'],
    blurb: {
      es: 'En Pasadena tocamos bodas en jardines y mansiones históricas, fiestas en Old Pasadena y celebraciones familiares en Madison Heights.',
      en: 'In Pasadena we play weddings at gardens and historic estates, parties in Old Pasadena, and family celebrations in Madison Heights.',
    },
  },
  {
    slug: 'altadena', name: 'Altadena', lat: 34.1897, lng: -118.1312,
    neighborhoods: ['Christmas Tree Lane', 'Lake Avenue', 'Altadena Meadows'],
    blurb: {
      es: 'Altadena nos recibe para fiestas en patios amplios, serenatas sobre Lake Avenue y reuniones familiares cerca de Christmas Tree Lane.',
      en: 'Altadena hosts us for backyard parties, serenatas along Lake Avenue, and family gatherings near Christmas Tree Lane.',
    },
  },
  {
    slug: 'santa-monica', name: 'Santa Monica', lat: 34.0195, lng: -118.4912,
    neighborhoods: ['Montana Avenue', 'Ocean Park', 'Downtown Santa Monica'],
    blurb: {
      es: 'En Santa Monica tocamos bodas frente al mar, cumpleaños en restaurantes de Montana Avenue y fiestas privadas en Ocean Park.',
      en: 'In Santa Monica we play oceanfront weddings, birthdays at Montana Avenue restaurants, and private parties in Ocean Park.',
    },
  },
  {
    slug: 'san-fernando-valley', name: 'San Fernando Valley', nameEs: 'el Valle de San Fernando', lat: 34.2381, lng: -118.4396,
    neighborhoods: ['San Fernando', 'Sylmar', 'Pacoima', 'Van Nuys', 'North Hollywood', 'Encino'],
    blurb: {
      es: 'El Valle de San Fernando es donde nuestro director, Cesar, empezó a tocar mariachi, en San Fernando Middle School. Hoy tocamos cumpleaños, velorios, eventos de charros y tardes de restaurante de San Fernando a Encino.',
      en: 'The San Fernando Valley is where our director, Cesar, started playing mariachi, at San Fernando Middle School. Today we play birthdays, wakes, charro events and restaurant afternoons from San Fernando to Encino.',
    },
    recentGigsPeriod: { es: 'septiembre a diciembre de 2026', en: 'September to December 2026' },
    recentGigs: [
      { es: 'Un cumpleaños de 80 años en San Fernando.', en: 'An 80th birthday in San Fernando.' },
      { es: 'Un evento de charros en Sylmar.', en: 'A charro event in Sylmar.' },
      {
        es: 'Dos tardes de domingo en un restaurante sobre Ventura Boulevard, en Encino.',
        en: 'Two Sunday afternoons at a restaurant on Ventura Boulevard in Encino.',
      },
      { es: 'Un velorio en North Hollywood.', en: 'A wake (velorio) in North Hollywood.' },
      { es: 'Una fiesta con 6 músicos en Van Nuys.', en: 'A party with 6 musicians in Van Nuys.' },
      { es: 'Una fiesta de 2 horas en Pacoima.', en: 'A 2-hour party in Pacoima.' },
    ],
  },
  {
    slug: 'inglewood', name: 'Inglewood', lat: 33.9617, lng: -118.3531,
    neighborhoods: ['Inglewood', 'Lennox'],
    blurb: {
      es: 'Inglewood y Lennox nos llamaron varias veces este otoño: mañanitas temprano para un cumpleaños, fiestas de noche y una familia que nos encontró en TikTok.',
      en: 'Inglewood and Lennox called us several times this fall: early-morning Mañanitas for a birthday, evening parties, and a family who found us on TikTok.',
    },
    recentGigsPeriod: { es: 'octubre a noviembre de 2026', en: 'October to November 2026' },
    recentGigs: [
      {
        es: 'Las Mañanitas a las 9:30 de la mañana para el cumpleaños de una hija.',
        en: "Las Mañanitas at 9:30 in the morning for a daughter's birthday.",
      },
      { es: 'Una fiesta de 2 horas de noche en Inglewood.', en: 'A 2-hour evening party in Inglewood.' },
      {
        es: 'Una fiesta en Lennox, reservada por una familia que nos vio en TikTok.',
        en: 'A party in Lennox, booked by a family who saw us on TikTok.',
      },
    ],
  },
]

export function getCity(slug: string): City | undefined {
  return CITIES.find((c) => c.slug === slug)
}

/** The city's display name for a locale. */
export function cityName(city: City, locale: 'es' | 'en'): string {
  return locale === 'es' && city.nameEs ? city.nameEs : city.name
}

export function cityDistanceMi(city: City): number {
  return haversineMiles({ lat: siteConfig.baseLat, lng: siteConfig.baseLng }, city)
}
