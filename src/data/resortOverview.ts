import { MediaAsset, RESORT_MEDIA } from './homepage';

export interface ArrivalHighlight {
  id: string;
  label: string;
  description: string;
  icon: 'mapPin' | 'doorOpen' | 'phone';
}

export const ARRIVAL_HIGHLIGHTS: ArrivalHighlight[] = [
  {
    id: 'resort-location',
    label: 'Resort Location',
    description:
      'Located directly off Uttrayan NH-2 in Jealgora, Gobindpur, Dhanbad, Jharkhand 826008.',
    icon: 'mapPin',
  },
  {
    id: 'arrival-experience',
    label: 'Arrival Experience',
    description:
      'A calm, welcoming entry designed to transition every guest smoothly into the serenity of the grounds.',
    icon: 'doorOpen',
  },
  {
    id: 'guest-assistance',
    label: 'Guest Assistance',
    description:
      'Reach our front desk directly on +91 72800 23024 for arrival guidance and stay enquiries.',
    icon: 'phone',
  },
];

export interface AmenityShowcaseItem {
  number: string;
  id: string;
  title: string;
  description: string;
  href: string;
  icon: 'bed' | 'waves' | 'droplets' | 'utensils' | 'trees' | 'concierge';
  media: MediaAsset;
}

export const OVERVIEW_AMENITIES: AmenityShowcaseItem[] = [
  {
    number: '01',
    id: 'accommodation',
    title: 'Accommodation',
    description: 'Comfortable spaces for relaxation.',
    href: '/accommodation',
    icon: 'bed',
    media: RESORT_MEDIA.cottageVeranda,
  },
  {
    number: '02',
    id: 'swimming-pool',
    title: 'Swimming Pool',
    description: 'An opportunity to unwind and enjoy the surroundings.',
    href: '/experiences#swimming-pool',
    icon: 'waves',
    media: RESORT_MEDIA.heroSanctuary,
  },
  {
    number: '03',
    id: 'private-splash-pools',
    title: 'Private Splash Pools',
    description: 'A distinctive water experience.',
    href: '/experiences#private-splash-pools',
    icon: 'droplets',
    media: RESORT_MEDIA.splashPool,
  },
  {
    number: '04',
    id: 'dining',
    title: 'Dining',
    description: 'Restaurant and café experiences.',
    href: '/dining',
    icon: 'utensils',
    media: RESORT_MEDIA.fineDining,
  },
  {
    number: '05',
    id: 'recreation',
    title: 'Recreation',
    description: 'Activities and leisure facilities.',
    href: '/experiences#recreation',
    icon: 'trees',
    media: RESORT_MEDIA.natureTrails,
  },
  {
    number: '06',
    id: 'guest-services',
    title: 'Guest Services',
    description: 'Information and assistance for visitors.',
    href: '/contact',
    icon: 'concierge',
    media: RESORT_MEDIA.celebrationLawn,
  },
];

export interface PropertyGlanceItem {
  id: string;
  title: string;
  caption: string;
  href: string;
  spanClass: string;
  aspectClass: string;
  media: MediaAsset;
}

export const PROPERTY_GLANCE_ITEMS: PropertyGlanceItem[] = [
  {
    id: 'glance-architecture',
    title: 'Resort Architecture',
    caption: 'Composed low-rise pavilions and serene architectural lines framed by greenery.',
    href: '/about#about-sambodhi',
    spanClass: 'lg:col-span-7',
    aspectClass: 'aspect-[16/10]',
    media: RESORT_MEDIA.heroSanctuary,
  },
  {
    id: 'glance-accommodation',
    title: 'Accommodation Areas',
    caption: 'Distinctive cottages and suite wings arranged for privacy and ease.',
    href: '/accommodation',
    spanClass: 'lg:col-span-5',
    aspectClass: 'aspect-[4/5] lg:aspect-auto lg:h-full',
    media: RESORT_MEDIA.cottageVeranda,
  },
  {
    id: 'glance-outdoor',
    title: 'Outdoor Spaces',
    caption: 'Open-air lawns, shaded pathways, and peaceful natural vistas.',
    href: '/experiences#nature-and-trails',
    spanClass: 'lg:col-span-4',
    aspectClass: 'aspect-[4/5]',
    media: RESORT_MEDIA.natureTrails,
  },
  {
    id: 'glance-dining',
    title: 'Dining Areas',
    caption: 'Warm hospitality across our Restaurant and Bit & Bits Café.',
    href: '/dining',
    spanClass: 'lg:col-span-4',
    aspectClass: 'aspect-[4/5]',
    media: RESORT_MEDIA.fineDining,
  },
  {
    id: 'glance-leisure',
    title: 'Leisure Facilities',
    caption: 'Swimming pool, private splash pools, and relaxed recreation spaces.',
    href: '/experiences',
    spanClass: 'lg:col-span-4',
    aspectClass: 'aspect-[4/5]',
    media: RESORT_MEDIA.splashPool,
  },
];

export type OverviewGalleryCategory =
  | 'All'
  | 'Exterior & Architecture'
  | 'Resort Grounds'
  | 'Accommodation'
  | 'Swimming Pool'
  | 'Dining'
  | 'Experiences';

export const OVERVIEW_GALLERY_CATEGORIES: OverviewGalleryCategory[] = [
  'All',
  'Exterior & Architecture',
  'Resort Grounds',
  'Accommodation',
  'Swimming Pool',
  'Dining',
  'Experiences',
];

export interface OverviewGalleryItem {
  id: string;
  title: string;
  category: Exclude<OverviewGalleryCategory, 'All'>;
  aspectClass: string;
  media: MediaAsset;
}

export const OVERVIEW_GALLERY_ITEMS: OverviewGalleryItem[] = [
  {
    id: 'ov-ext',
    title: 'Sanctuary Pavilions & Poolside Reflections',
    category: 'Exterior & Architecture',
    aspectClass: 'aspect-[16/10]',
    media: RESORT_MEDIA.heroSanctuary,
  },
  {
    id: 'ov-grounds',
    title: 'Shaded Pathways Through the Grounds',
    category: 'Resort Grounds',
    aspectClass: 'aspect-[3/4]',
    media: RESORT_MEDIA.natureTrails,
  },
  {
    id: 'ov-accom',
    title: 'Cottage Veranda & Garden Outlook',
    category: 'Accommodation',
    aspectClass: 'aspect-[4/3]',
    media: RESORT_MEDIA.cottageVeranda,
  },
  {
    id: 'ov-pool',
    title: 'Secluded Splash Pool Sanctuary',
    category: 'Swimming Pool',
    aspectClass: 'aspect-[4/5]',
    media: RESORT_MEDIA.splashPool,
  },
  {
    id: 'ov-dining',
    title: 'Evening Dining Pavilion',
    category: 'Dining',
    aspectClass: 'aspect-[4/3]',
    media: RESORT_MEDIA.fineDining,
  },
  {
    id: 'ov-exp',
    title: 'Twilight Outdoor Gatherings & Leisure',
    category: 'Experiences',
    aspectClass: 'aspect-[16/10]',
    media: RESORT_MEDIA.celebrationLawn,
  },
];
