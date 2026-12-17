export interface MediaAsset {
  src: string;
  alt: string;
  /**
   * True for editorial mood photography used prior to uploading verified
   * Sambodhi Retreat property photos. Replace src in this registry once
   * official property photography is supplied.
   */
  isIllustrativeMood: boolean;
}

export const RESORT_CONTACT = {
  brandName: 'Sambodhi Retreat',
  fullAddress: 'Uttrayan NH-2, Jealgora, Gobindpur, Dhanbad, Jharkhand 826008',
  shortAddress: 'Gobindpur, Dhanbad, Jharkhand',
  phoneDisplay: '+91 72800 23024',
  phoneHref: 'tel:+917280023024',
  emailPlaceholder: 'reservations@sambodhiretreat.com',
  whatsappBaseHref: 'https://wa.me/917280023024',
  directionsHref:
    'https://www.google.com/maps/dir/?api=1&destination=Sambodhi+Retreat%2C+Uttrayan+NH-2%2C+Jealgora%2C+Gobindpur%2C+Dhanbad%2C+Jharkhand+826008',
  mapPlaceQuery:
    'Sambodhi Retreat, Uttrayan NH-2, Jealgora, Gobindpur, Dhanbad, Jharkhand 826008',
} as const;

export function buildWhatsAppUrl(message: string): string {
  return `${RESORT_CONTACT.whatsappBaseHref}?text=${encodeURIComponent(message)}`;
}

/**
 * Centralized photography registry.
 * Swap these paths with verified Sambodhi Retreat property photography as assets become available.
 */
export const RESORT_MEDIA: Record<string, MediaAsset> = {
  heroSanctuary: {
    src: '/src/assets/images/sambodhi_hero_sanctuary_1797078099286.jpg',
    alt: 'Serene boutique nature resort pool reflecting tropical palms at golden hour',
    isIllustrativeMood: true,
  },
  cottageVeranda: {
    src: '/src/assets/images/sambodhi_cottage_suite_1797078102299.jpg',
    alt: 'Warm timber and stone resort cottage veranda surrounded by lush garden foliage',
    isIllustrativeMood: true,
  },
  splashPool: {
    src: '/src/assets/images/sambodhi_splash_pool_1797078100771.jpg',
    alt: 'Secluded private plunge splash pool framed by natural stone decking and tropical greenery',
    isIllustrativeMood: true,
  },
  fineDining: {
    src: '/src/assets/images/sambodhi_fine_dining_1797078102349.jpg',
    alt: 'Warm timber dining pavilion lit by brass lanterns overlooking lush resort gardens',
    isIllustrativeMood: true,
  },
  celebrationLawn: {
    src: '/src/assets/images/sambodhi_celebration_lawn_1797078102863.jpg',
    alt: 'Twilight outdoor resort celebration lawn illuminated with warm canopy lanterns',
    isIllustrativeMood: true,
  },
  natureTrails: {
    src: '/src/assets/images/sambodhi_nature_trails_1797078103000.jpg',
    alt: 'Shaded stone pathway winding through lush palm gardens in soft morning light',
    isIllustrativeMood: true,
  },
};

export interface AccommodationItem {
  id: string;
  name: string;
  eyebrow: string;
  description: string;
  verifiedHighlights: string[];
  detailsHref: string;
  bookHref: string;
  media: MediaAsset;
}

export const ACCOMMODATION_CATEGORIES: AccommodationItem[] = [
  {
    id: 'tree-cottages',
    name: 'Tree Cottages',
    eyebrow: 'Canopy Setting',
    description:
      'Elevated, nature-immersed cottages framed by greenery for guests seeking quiet solitude above the garden grounds.',
    verifiedHighlights: ['Nature Surroundings', 'Resort Pool Access', 'In-House Dining Access'],
    detailsHref: '/accommodation#tree-cottages',
    bookHref: '/book-your-stay?room=Tree+Cottages',
    media: RESORT_MEDIA.cottageVeranda,
  },
  {
    id: 'honeymoon-cottage',
    name: 'Honeymoon Cottage',
    eyebrow: 'Secluded Sanctuary',
    description:
      'An intimate private retreat thoughtfully composed for couples celebrating unhurried time together amidst tranquil grounds.',
    verifiedHighlights: ['Private Setting', 'Resort Dining Access', 'Tranquil Garden Grounds'],
    detailsHref: '/accommodation#honeymoon-cottage',
    bookHref: '/book-your-stay?room=Honeymoon+Cottage',
    media: RESORT_MEDIA.splashPool,
  },
  {
    id: 'gol-building',
    name: 'Gol Building',
    eyebrow: 'Signature Architecture',
    description:
      'Distinctive circular-inspired resort accommodations pairing timeless comfort with effortless access to the estate lawns.',
    verifiedHighlights: ['Signature Resort Wing', 'Garden Access', 'Bit & Bits Café Nearby'],
    detailsHref: '/accommodation#gol-building',
    bookHref: '/book-your-stay?room=Gol+Building',
    media: RESORT_MEDIA.heroSanctuary,
  },
  {
    id: 'suites-rooms',
    name: 'Suites Rooms',
    eyebrow: 'Refined Living',
    description:
      'Generously appointed suites crafted for relaxed family stays and discerning travellers who value calm, spacious comfort.',
    verifiedHighlights: ['Spacious Category', 'Swimming Pool Access', 'Restaurant Access'],
    detailsHref: '/accommodation#suites-rooms',
    bookHref: '/book-your-stay?room=Suites+Rooms',
    media: RESORT_MEDIA.cottageVeranda,
  },
  {
    id: 'buddha-heights',
    name: 'Buddha Heights',
    eyebrow: 'Elevated Outlook',
    description:
      'Peaceful upper-level accommodations offering serene perspectives across Sambodhi Retreat’s landscaped grounds.',
    verifiedHighlights: ['Elevated Views', 'Resort Trails Access', 'Recreation Access'],
    detailsHref: '/accommodation#buddha-heights',
    bookHref: '/book-your-stay?room=Buddha+Heights',
    media: RESORT_MEDIA.natureTrails,
  },
];

export interface ExperienceItem {
  id: string;
  title: string;
  eyebrow: string;
  description: string;
  href: string;
  media: MediaAsset;
  featuredSpan: string;
}

export const EXPERIENCE_CATEGORIES: ExperienceItem[] = [
  {
    id: 'swimming-pool',
    title: 'Swimming Pool',
    eyebrow: 'Water & Stillness',
    description:
      'Unwind beside tranquil waters framed by lush greenery, sun-warmed stone decks, and peaceful resort horizons.',
    href: '/experiences#swimming-pool',
    media: RESORT_MEDIA.heroSanctuary,
    featuredSpan: 'lg:col-span-7',
  },
  {
    id: 'private-splash-pools',
    title: 'Private Splash Pools',
    eyebrow: 'Intimate Leisure',
    description:
      'Secluded splash pools designed for unhurried, refreshing moments in a calm and private atmosphere.',
    href: '/experiences#private-splash-pools',
    media: RESORT_MEDIA.splashPool,
    featuredSpan: 'lg:col-span-5',
  },
  {
    id: 'nature-and-trails',
    title: 'Nature & Trails',
    eyebrow: 'Botanical Walks',
    description:
      'Stroll along shaded pathways surrounded by mature trees, fresh air, and quiet mornings across the retreat.',
    href: '/experiences#nature-and-trails',
    media: RESORT_MEDIA.natureTrails,
    featuredSpan: 'lg:col-span-4',
  },
  {
    id: 'recreation',
    title: 'Recreation',
    eyebrow: 'Shared Moments',
    description:
      'Thoughtful leisure spaces inviting families, friends, and retreat guests to reconnect at an easy pace.',
    href: '/experiences#recreation',
    media: RESORT_MEDIA.celebrationLawn,
    featuredSpan: 'lg:col-span-4',
  },
  {
    id: 'relaxation',
    title: 'Relaxation',
    eyebrow: 'Restorative Calm',
    description:
      'Quiet verandas, green vistas, and unhurried hospitality created to help you pause and truly restore.',
    href: '/experiences#relaxation',
    media: RESORT_MEDIA.cottageVeranda,
    featuredSpan: 'lg:col-span-4',
  },
];

export interface EventCategoryItem {
  id: string;
  title: string;
  description: string;
  href: string;
  media: MediaAsset;
}

export const CELEBRATION_CATEGORIES: EventCategoryItem[] = [
  {
    id: 'weddings',
    title: 'Weddings',
    description:
      'Timeless outdoor and indoor settings curated for graceful ceremonies and joyous family celebrations.',
    href: '/events#weddings',
    media: RESORT_MEDIA.celebrationLawn,
  },
  {
    id: 'corporate-events',
    title: 'Corporate Events',
    description:
      'Serene, distraction-free resort environments suited for leadership retreats, offsites, and formal gatherings.',
    href: '/events#corporate-events',
    media: RESORT_MEDIA.heroSanctuary,
  },
  {
    id: 'banquets',
    title: 'Banquets',
    description:
      'Welcoming banquet spaces complemented by attentive hospitality and refined table service.',
    href: '/events#banquets',
    media: RESORT_MEDIA.fineDining,
  },
  {
    id: 'special-celebrations',
    title: 'Special Celebrations',
    description:
      'Intimate anniversaries, milestone dinners, and private evenings hosted with warmth and care.',
    href: '/events#special-occasions',
    media: RESORT_MEDIA.splashPool,
  },
];

export interface TrustHighlight {
  id: string;
  title: string;
  description: string;
  iconName: 'compass' | 'home' | 'utensils' | 'mapPin';
}

export const WHY_CHOOSE_HIGHLIGHTS: TrustHighlight[] = [
  {
    id: 'experiences',
    title: 'Memorable Resort Experiences',
    description:
      'Swimming pool mornings, private splash pools, and peaceful nature trails designed for restorative escapes.',
    iconName: 'compass',
  },
  {
    id: 'accommodation',
    title: 'Distinctive Accommodation',
    description:
      'Five unique stay categories—from elevated Tree Cottages to serene Suites Rooms and Buddha Heights.',
    iconName: 'home',
  },
  {
    id: 'dining-recreation',
    title: 'Dining & Recreation',
    description:
      'Unhurried meals at our Restaurant, relaxed moments at Bit & Bits Café, and spaces built for togetherness.',
    iconName: 'utensils',
  },
  {
    id: 'location',
    title: 'Convenient Location',
    description:
      'Accessible directly via Uttrayan NH-2 in Gobindpur, Dhanbad, offering effortless arrival into tranquil greenery.',
    iconName: 'mapPin',
  },
];

export interface GuestReview {
  id: string;
  guestName: string;
  stayContext: string;
  review: string;
  verifiedRating?: number;
  guestPhoto?: string;
}

/**
 * Populate strictly with verified guest reviews once provided by Sambodhi Retreat.
 * Empty by default to avoid displaying fabricated testimonials.
 */
export const VERIFIED_TESTIMONIALS: GuestReview[] = [];

export type GalleryCategory =
  | 'All'
  | 'Resort Overview'
  | 'Accommodation'
  | 'Swimming Pool'
  | 'Dining'
  | 'Events'
  | 'Nature';

export const GALLERY_CATEGORIES: GalleryCategory[] = [
  'All',
  'Resort Overview',
  'Accommodation',
  'Swimming Pool',
  'Dining',
  'Events',
  'Nature',
];

export interface GalleryItem {
  id: string;
  title: string;
  category: Exclude<GalleryCategory, 'All'>;
  aspectClass: string;
  media: MediaAsset;
}

export const GALLERY_ITEMS: GalleryItem[] = [
  {
    id: 'gal-overview',
    title: 'Sanctuary Grounds at Golden Hour',
    category: 'Resort Overview',
    aspectClass: 'aspect-[4/3]',
    media: RESORT_MEDIA.heroSanctuary,
  },
  {
    id: 'gal-accommodation',
    title: 'Garden Cottage Veranda',
    category: 'Accommodation',
    aspectClass: 'aspect-[3/4]',
    media: RESORT_MEDIA.cottageVeranda,
  },
  {
    id: 'gal-pool',
    title: 'Private Splash Pool & Stone Deck',
    category: 'Swimming Pool',
    aspectClass: 'aspect-[4/3]',
    media: RESORT_MEDIA.splashPool,
  },
  {
    id: 'gal-dining',
    title: 'Evening Table at the Pavilion',
    category: 'Dining',
    aspectClass: 'aspect-[4/5]',
    media: RESORT_MEDIA.fineDining,
  },
  {
    id: 'gal-events',
    title: 'Twilight Lawn Celebrations',
    category: 'Events',
    aspectClass: 'aspect-[4/3]',
    media: RESORT_MEDIA.celebrationLawn,
  },
  {
    id: 'gal-nature',
    title: 'Morning Botanical Pathways',
    category: 'Nature',
    aspectClass: 'aspect-[16/10]',
    media: RESORT_MEDIA.natureTrails,
  },
];
