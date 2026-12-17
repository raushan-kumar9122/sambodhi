import { MediaAsset, RESORT_MEDIA } from './homepage';

export interface PhilosophyPillar {
  number: string;
  title: string;
  description: string;
  icon: 'trees' | 'hospitality' | 'comfort' | 'experiences';
}

export const PHILOSOPHY_PILLARS: PhilosophyPillar[] = [
  {
    number: '01',
    title: 'Nature',
    description: 'Celebrate the beauty and calm of natural surroundings.',
    icon: 'trees',
  },
  {
    number: '02',
    title: 'Hospitality',
    description: 'Make every guest feel welcomed and valued.',
    icon: 'hospitality',
  },
  {
    number: '03',
    title: 'Comfort',
    description: 'Create spaces that invite relaxation and ease.',
    icon: 'comfort',
  },
  {
    number: '04',
    title: 'Experiences',
    description: 'Make every visit meaningful and memorable.',
    icon: 'experiences',
  },
];

export interface AboutExperienceHighlight {
  id: string;
  eyebrow: string;
  title: string;
  description: string;
  href: string;
  spanClass: string;
  media: MediaAsset;
}

export const ABOUT_EXPERIENCE_HIGHLIGHTS: AboutExperienceHighlight[] = [
  {
    id: 'distinctive-accommodation',
    eyebrow: 'Stay',
    title: 'Distinctive Accommodation',
    description:
      'From elevated Tree Cottages and the Honeymoon Cottage to Gol Building, Suites Rooms, and Buddha Heights.',
    href: '/accommodation',
    spanClass: 'lg:col-span-7',
    media: RESORT_MEDIA.cottageVeranda,
  },
  {
    id: 'swimming-pool',
    eyebrow: 'Water & Stillness',
    title: 'Swimming Pool',
    description:
      'Tranquil main swimming pool and private splash pools framed by calm natural greenery.',
    href: '/experiences#swimming-pool',
    spanClass: 'lg:col-span-5',
    media: RESORT_MEDIA.splashPool,
  },
  {
    id: 'dining-and-cafe',
    eyebrow: 'Culinary Moments',
    title: 'Dining & Café',
    description:
      'Warm hospitality across our in-house Restaurant and relaxed pauses at Bit & Bits Café.',
    href: '/dining',
    spanClass: 'lg:col-span-4',
    media: RESORT_MEDIA.fineDining,
  },
  {
    id: 'nature-and-recreation',
    eyebrow: 'Grounds & Leisure',
    title: 'Nature & Recreation',
    description:
      'Shaded botanical walks, peaceful garden trails, and thoughtful spaces for unhurried recreation.',
    href: '/experiences#nature-and-trails',
    spanClass: 'lg:col-span-4',
    media: RESORT_MEDIA.natureTrails,
  },
  {
    id: 'events-and-celebrations',
    eyebrow: 'Gatherings',
    title: 'Events & Celebrations',
    description:
      'Graceful settings curated for weddings, corporate gatherings, banquets, and milestone occasions.',
    href: '/events',
    spanClass: 'lg:col-span-4',
    media: RESORT_MEDIA.celebrationLawn,
  },
];
