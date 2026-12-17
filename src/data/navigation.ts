export interface DropdownSubItem {
  label: string;
  href: string;
  description: string;
}

export interface DropdownConfig {
  eyebrow: string;
  heading: string;
  summary: string;
  ctaLabel: string;
  ctaHref: string;
  /**
   * Optional real resort photograph URL. Only populate with verified
   * uploaded resort photography — never fabricated imagery.
   */
  previewImage?: string;
  previewImageAlt?: string;
  items: DropdownSubItem[];
}

export interface NavItem {
  id: string;
  label: string;
  href: string;
  showOnTablet?: boolean;
  dropdown?: DropdownConfig;
}

export interface RouteMeta {
  path: string;
  title: string;
  subtitle: string;
}

export const BRAND_INFO = {
  name: 'Sambodhi Retreat',
  logoSrc: '/assets/aistudio/logosam_fa20e589.jpg',
  location: 'Gobindpur, Dhanbad, Jharkhand',
  phoneDisplay: '+91 72800 23024',
  phoneHref: 'tel:+917280023024',
  bookingHref: '/book-your-stay',
  instagramHref: 'https://www.instagram.com/sambodhiretreat/',
  facebookHref: 'https://www.facebook.com/sambodhiretreat/',
} as const;

export const NAVIGATION_ITEMS: NavItem[] = [
  {
    id: 'home',
    label: 'HOME',
    href: '/',
    showOnTablet: false,
  },
  {
    id: 'the-retreat',
    label: 'THE RETREAT',
    href: '/about',
    showOnTablet: true,
    dropdown: {
      eyebrow: 'The Sanctuary',
      heading: 'A Quiet Refuge in Jharkhand',
      summary:
        'Rooted in stillness and natural architecture, Sambodhi Retreat offers understated hospitality nestled in Gobindpur, Dhanbad.',
      ctaLabel: 'Discover the Retreat',
      ctaHref: '/about',
      items: [
        {
          label: 'Our Story',
          href: '/about#our-story',
          description: 'The heritage, philosophy, and vision behind the sanctuary.',
        },
        {
          label: 'About Sambodhi',
          href: '/about#about-sambodhi',
          description: 'Architectural serenity shaped by local landscape and craft.',
        },
        {
          label: 'Resort Overview',
          href: '/about/resort-overview#resort-overview',
          description: 'Grounds, arrival details, and bespoke guest amenities.',
        },
      ],
    },
  },
  {
    id: 'stay',
    label: 'STAY',
    href: '/accommodation',
    showOnTablet: true,
    dropdown: {
      eyebrow: 'Accommodations',
      heading: 'Private Cottages & Suites',
      summary:
        'Thoughtfully proportioned dwellings designed for unhurried rest, organic textures, and serene garden or canopy views.',
      ctaLabel: 'View All Residences',
      ctaHref: '/accommodation',
      items: [
        {
          label: 'Tree Cottages',
          href: '/accommodation#tree-cottages',
          description: 'Elevated timber-accented retreats set amidst mature foliage.',
        },
        {
          label: 'Honeymoon Cottage',
          href: '/accommodation#honeymoon-cottage',
          description: 'Secluded romantic sanctuary curated for quiet togetherness.',
        },
        {
          label: 'Gol Building',
          href: '/accommodation#gol-building',
          description: 'Signature circular architectural rooms with timeless grace.',
        },
        {
          label: 'Suites Rooms',
          href: '/accommodation#suites-rooms',
          description: 'Expansive living spaces with refined furnishings and privacy.',
        },
        {
          label: 'Buddha Heights',
          href: '/accommodation#buddha-heights',
          description: 'Elevated rooms offering tranquil outlooks across the estate.',
        },
      ],
    },
  },
  {
    id: 'experiences',
    label: 'EXPERIENCES',
    href: '/experiences',
    showOnTablet: true,
    dropdown: {
      eyebrow: 'Curated Leisure',
      heading: 'Unwind at Your Own Pace',
      summary:
        'From calm morning walks beneath shaded trails to unhurried afternoons by the water, every moment restores balance.',
      ctaLabel: 'Explore Experiences',
      ctaHref: '/experiences',
      items: [
        {
          label: 'Swimming Pool',
          href: '/experiences#swimming-pool',
          description: 'Tranquil main pool bordered by lush greenery and loungers.',
        },
        {
          label: 'Private Splash Pools',
          href: '/experiences#private-splash-pools',
          description: 'Intimate water sanctuaries reserved for serene relaxation.',
        },
        {
          label: 'Nature & Trails',
          href: '/experiences#nature-and-trails',
          description: 'Guided garden walks and contemplative green pathways.',
        },
        {
          label: 'Recreation',
          href: '/experiences#recreation',
          description: 'Thoughtful indoor and outdoor leisure for every guest.',
        },
      ],
    },
  },
  {
    id: 'dining',
    label: 'DINING',
    href: '/dining',
    showOnTablet: true,
    dropdown: {
      eyebrow: 'Culinary Table',
      heading: 'Seasonal & Regional Craft',
      summary:
        'Unrushed dining celebrating fresh seasonal produce, warm regional flavours, and artisanal café moments throughout the day.',
      ctaLabel: 'Explore Dining',
      ctaHref: '/dining',
      items: [
        {
          label: 'Restaurant',
          href: '/dining#restaurant',
          description: 'Signature all-day dining crafted with refined culinary care.',
        },
        {
          label: 'Bit & Bits Café',
          href: '/dining#bit-and-bits-cafe',
          description: 'Artisanal coffees, small plates, and relaxed afternoon tea.',
        },
        {
          label: 'Dining Experience',
          href: '/dining#dining-experience',
          description: 'Bespoke private tables and curated al fresco evenings.',
        },
      ],
    },
  },
  {
    id: 'celebrations',
    label: 'CELEBRATIONS',
    href: '/events',
    showOnTablet: false,
    dropdown: {
      eyebrow: 'Gatherings',
      heading: 'Bespoke Occasions & Events',
      summary:
        'Graceful indoor halls and open-air lawns tailored for intimate weddings, executive retreats, and milestone celebrations.',
      ctaLabel: 'Plan Your Celebration',
      ctaHref: '/events',
      items: [
        {
          label: 'Weddings',
          href: '/events#weddings',
          description: 'Timeless destination weddings framed by serene landscapes.',
        },
        {
          label: 'Corporate Events',
          href: '/events#corporate-events',
          description: 'Focused executive offsites and leadership conferences.',
        },
        {
          label: 'Banquets',
          href: '/events#banquets',
          description: 'Refined banquet venues with bespoke culinary service.',
        },
        {
          label: 'Special Occasions',
          href: '/events#special-occasions',
          description: 'Private anniversaries, family milestones, and curated soirées.',
        },
      ],
    },
  },
  {
    id: 'gallery',
    label: 'GALLERY',
    href: '/gallery',
    showOnTablet: false,
  },
  {
    id: 'contact',
    label: 'CONTACT',
    href: '/contact',
    showOnTablet: false,
  },
];

export const ROUTE_CATALOG: Record<string, RouteMeta> = {
  '/': {
    path: '/',
    title: 'Home',
    subtitle: 'Sambodhi Retreat — Gobindpur, Dhanbad, Jharkhand',
  },
  '/about': {
    path: '/about',
    title: 'The Retreat',
    subtitle: 'Our Story, Philosophy & Resort Overview',
  },
  '/about/resort-overview': {
    path: '/about/resort-overview',
    title: 'Resort Overview',
    subtitle: 'Grounds, Arrival Details & Thoughtful Guest Amenities',
  },
  '/accommodation': {
    path: '/accommodation',
    title: 'Stay',
    subtitle: 'Tree Cottages, Honeymoon Cottage, Gol Building, Suites Rooms & Buddha Heights',
  },
  '/experiences': {
    path: '/experiences',
    title: 'Experiences',
    subtitle: 'Swimming Pool, Private Splash Pools, Nature & Trails, and Recreation',
  },
  '/dining': {
    path: '/dining',
    title: 'Dining',
    subtitle: 'Restaurant, Bit & Bits Café, and Curated Dining Experiences',
  },
  '/events': {
    path: '/events',
    title: 'Celebrations',
    subtitle: 'Weddings, Corporate Events, Banquets & Special Occasions',
  },
  '/gallery': {
    path: '/gallery',
    title: 'Gallery',
    subtitle: 'Visual Stories of Sambodhi Retreat',
  },
  '/contact': {
    path: '/contact',
    title: 'Contact',
    subtitle: 'Location, Directions & Guest Concierge',
  },
  '/book-your-stay': {
    path: '/book-your-stay',
    title: 'Reserve Your Stay',
    subtitle: 'Direct Reservations — Sambodhi Retreat',
  },
  '/offers': {
    path: '/offers',
    title: 'Offers & Packages',
    subtitle: 'Seasonal Retreat Packages & Direct Booking Privileges',
  },
  '/privacy-policy': {
    path: '/privacy-policy',
    title: 'Privacy Policy',
    subtitle: 'Guest Privacy & Data Care — Sambodhi Retreat',
  },
  '/terms': {
    path: '/terms',
    title: 'Terms & Conditions',
    subtitle: 'Hospitality Guidelines & Terms of Stay — Sambodhi Retreat',
  },
  '/cancellation-policy': {
    path: '/cancellation-policy',
    title: 'Cancellation Policy',
    subtitle: 'Reservation Changes & Cancellation Guidelines',
  },
};
