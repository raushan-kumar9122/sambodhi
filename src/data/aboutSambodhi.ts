import { MediaAsset, RESORT_MEDIA } from './homepage';

export interface ArchitectureHighlight {
  number: string;
  title: string;
  description: string;
}

export const ARCHITECTURE_HIGHLIGHTS: ArchitectureHighlight[] = [
  {
    number: '01',
    title: 'Natural Character',
    description:
      'A visual language inspired by the beauty of natural surroundings.',
  },
  {
    number: '02',
    title: 'Thoughtful Spaces',
    description:
      'Spaces designed to create a welcoming and comfortable atmosphere.',
  },
  {
    number: '03',
    title: 'Architectural Details',
    description:
      'A closer look at the forms, textures and details that define the property.',
  },
];

export interface CraftsmanshipDetailItem {
  id: string;
  number: string;
  category: string;
  caption: string;
  spanClass: string;
  aspectClass: string;
  media: MediaAsset;
}

export const CRAFTSMANSHIP_DETAILS: CraftsmanshipDetailItem[] = [
  {
    id: 'architectural-forms',
    number: '01',
    category: 'Architectural Forms',
    caption: 'Calm horizontal lines and shaded pavilions composed in dialogue with the grounds.',
    spanClass: 'lg:col-span-7',
    aspectClass: 'aspect-[16/10]',
    media: RESORT_MEDIA.heroSanctuary,
  },
  {
    id: 'natural-textures',
    number: '02',
    category: 'Natural Textures',
    caption: 'Earthy surfaces, warm timber tones, and soft natural light across quiet verandas.',
    spanClass: 'lg:col-span-5',
    aspectClass: 'aspect-[4/3] lg:aspect-auto lg:h-full',
    media: RESORT_MEDIA.cottageVeranda,
  },
  {
    id: 'outdoor-spaces',
    number: '03',
    category: 'Outdoor Spaces',
    caption: 'Open-air stone decks, tranquil water edges, and garden pathways built for stillness.',
    spanClass: 'lg:col-span-5',
    aspectClass: 'aspect-[4/3] lg:aspect-auto lg:h-full',
    media: RESORT_MEDIA.splashPool,
  },
  {
    id: 'interior-details',
    number: '04',
    category: 'Interior Details',
    caption: 'Refined warm lighting, tactile finishes, and composed hospitality interiors.',
    spanClass: 'lg:col-span-7',
    aspectClass: 'aspect-[16/10]',
    media: RESORT_MEDIA.fineDining,
  },
];

export interface ArchitectureGalleryItem {
  id: string;
  category:
    | 'Resort Exterior'
    | 'Cottage Architecture'
    | 'Landscape Views'
    | 'Outdoor Spaces'
    | 'Architectural Details';
  title: string;
  aspectClass: string;
  media: MediaAsset;
}

export const ARCHITECTURE_GALLERY_ITEMS: ArchitectureGalleryItem[] = [
  {
    id: 'arch-exterior',
    category: 'Resort Exterior',
    title: 'Pavilion Silhouettes & Reflecting Pool',
    aspectClass: 'aspect-[16/10]',
    media: RESORT_MEDIA.heroSanctuary,
  },
  {
    id: 'arch-cottage',
    category: 'Cottage Architecture',
    title: 'Shaded Timber Veranda & Garden Entry',
    aspectClass: 'aspect-[3/4]',
    media: RESORT_MEDIA.cottageVeranda,
  },
  {
    id: 'arch-landscape',
    category: 'Landscape Views',
    title: 'Botanical Pathways & Canopy Perspectives',
    aspectClass: 'aspect-[4/3]',
    media: RESORT_MEDIA.natureTrails,
  },
  {
    id: 'arch-outdoor',
    category: 'Outdoor Spaces',
    title: 'Secluded Stone Deck & Water Sanctuary',
    aspectClass: 'aspect-[4/5]',
    media: RESORT_MEDIA.splashPool,
  },
  {
    id: 'arch-details',
    category: 'Architectural Details',
    title: 'Lantern-Lit Colonnades & Evening Finishes',
    aspectClass: 'aspect-[4/3]',
    media: RESORT_MEDIA.fineDining,
  },
  {
    id: 'arch-twilight',
    category: 'Outdoor Spaces',
    title: 'Open-Air Gathering Lawns at Dusk',
    aspectClass: 'aspect-[16/10]',
    media: RESORT_MEDIA.celebrationLawn,
  },
];
