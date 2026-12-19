import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Expand,
  X,
} from 'lucide-react';
import { useCms } from '../../context/CmsContext';
import { isDefaultMoodAsset } from '../../data/cmsDefaults';
import {
  GALLERY_CATEGORIES,
  GALLERY_ITEMS,
} from '../../data/homepage';
import { isSafePublicUrl } from '../../lib/firebase';
import { Reveal } from './Reveal';

interface GallerySectionProps {
  onNavigate: (href: string) => void;
}

const ASPECT_CYCLE = [
  'aspect-[4/3]',
  'aspect-[3/4]',
  'aspect-[4/3]',
  'aspect-[4/5]',
  'aspect-[4/3]',
  'aspect-[16/10]',
];

export const GallerySection: React.FC<GallerySectionProps> = ({ onNavigate }) => {
  const { gallery } = useCms();
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  const imageGalleryItems = useMemo(() => {
    const publishedImages = gallery.filter(
      (item) => item.mediaType !== 'video' && item.url && isSafePublicUrl(item.url),
    );
    if (publishedImages.length > 0) {
      return publishedImages.map((item, idx) => ({
        id: item.id,
        title: item.title,
        category: item.category || 'Resort Overview',
        aspectClass: ASPECT_CYCLE[idx % ASPECT_CYCLE.length],
        media: {
          src: item.url,
          alt: item.altText || item.title,
          isIllustrativeMood: isDefaultMoodAsset(item.url),
        },
      }));
    }
    return GALLERY_ITEMS;
  }, [gallery]);

  const categories = useMemo(() => {
    if (gallery.some((g) => g.mediaType !== 'video' && g.url)) {
      const unique = Array.from(new Set(imageGalleryItems.map((i) => i.category)));
      return ['All', ...unique];
    }
    return GALLERY_CATEGORIES as string[];
  }, [gallery, imageGalleryItems]);

  const visibleItems =
    selectedCategory === 'All'
      ? imageGalleryItems
      : imageGalleryItems.filter((item) => item.category === selectedCategory);

  const activeLightboxItem =
    lightboxIndex !== null ? visibleItems[lightboxIndex] ?? null : null;

  useEffect(() => {
    if (lightboxIndex === null) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setLightboxIndex(null);
      } else if (event.key === 'ArrowRight') {
        setLightboxIndex((prev) =>
          prev === null ? null : (prev + 1) % visibleItems.length,
        );
      } else if (event.key === 'ArrowLeft') {
        setLightboxIndex((prev) =>
          prev === null
            ? null
            : (prev - 1 + visibleItems.length) % visibleItems.length,
        );
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [lightboxIndex, visibleItems.length]);

  return (
    <section
      id="gallery-showcase"
      aria-labelledby="gallery-heading"
      className="border-t border-[#173D32]/10 bg-[#F8F6EF] py-20 md:py-28 lg:py-32"
    >
      <div className="mx-auto max-w-[1440px] px-6 sm:px-8 lg:px-12">
        <Reveal className="flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <p className="text-[11px] font-semibold uppercase tracking-[0.26em] text-[#A88A36]">
              Gallery
            </p>
            <h2
              id="gallery-heading"
              className="mt-3.5 font-serif text-[clamp(2rem,3.4vw,3.15rem)] font-normal leading-[1.16] text-[#10291F] [text-wrap:balance]"
            >
              Discover Sambodhi Through Our Lens
            </h2>
          </div>

          {/* Interactive Filter Controls */}
          <div
            role="tablist"
            aria-label="Filter gallery by category"
            className="flex flex-wrap items-center gap-1.5"
          >
            {categories.map((category) => {
              const isSelected = selectedCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => {
                    setSelectedCategory(category);
                    setLightboxIndex(null);
                  }}
                  className={`min-h-[38px] border px-3.5 py-1.5 text-[10.5px] font-medium uppercase tracking-[0.14em] whitespace-nowrap transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A88A36] ${
                    isSelected
                      ? 'border-[#173D32] bg-[#173D32] text-[#FFFFFF]'
                      : 'border-[#173D32]/15 bg-[#FFFFFF] text-[#292B28]/80 hover:border-[#A88A36] hover:text-[#173D32]'
                  }`}
                >
                  {category}
                </button>
              );
            })}
          </div>
        </Reveal>

        {/* Responsive Masonry-Style Grid */}
        <div className="mt-12 columns-1 gap-6 space-y-6 sm:columns-2 lg:columns-3">
          {visibleItems.map((item, idx) => (
            <div key={item.id} className="break-inside-avoid">
              <button
                type="button"
                onClick={() => setLightboxIndex(idx)}
                aria-label={`View ${item.title} (${item.category}) in lightbox`}
                className="group relative block w-full overflow-hidden border border-[#173D32]/12 bg-[#10291F] text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#A88A36]"
              >
                <div className={`${item.aspectClass} w-full overflow-hidden`}>
                  <img
                    src={item.media.src}
                    alt={item.media.alt}
                    referrerPolicy="no-referrer"
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.05]"
                  />
                </div>

                {/* Hover Caption Overlay */}
                <div className="absolute inset-0 flex flex-col justify-between bg-gradient-to-t from-[#10291F]/85 via-[#10291F]/15 to-transparent p-5 opacity-0 transition-opacity duration-300 group-hover:opacity-100 group-focus-visible:opacity-100">
                  <div className="flex justify-end">
                    <span className="inline-flex h-9 w-9 items-center justify-center border border-[#F8F6EF]/40 bg-[#10291F]/55 text-[#FFFFFF]">
                      <Expand className="h-4 w-4" strokeWidth={1.6} aria-hidden="true" />
                    </span>
                  </div>
                  <div>
                    <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#DFC57B]">
                      {item.category}
                    </p>
                    <p className="mt-1 font-serif text-[19px] font-normal text-[#FFFFFF]">
                      {item.title}
                    </p>
                  </div>
                </div>
              </button>
            </div>
          ))}
        </div>

        {/* Bottom CTA */}
        <Reveal delayMs={100} className="mt-14 text-center">
          <a
            href="/gallery"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/gallery');
            }}
            className="group inline-flex min-h-[48px] items-center gap-3 border border-[#173D32] px-8 py-3.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#173D32] whitespace-nowrap transition-colors duration-250 hover:bg-[#173D32] hover:text-[#FFFFFF] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#A88A36]"
          >
            <span>VIEW FULL GALLERY</span>
            <ArrowRight
              className="h-3.5 w-3.5 text-[#A88A36] transition-transform duration-200 group-hover:translate-x-1 group-hover:text-[#DFC57B]"
              strokeWidth={1.8}
              aria-hidden="true"
            />
          </a>
        </Reveal>
      </div>

      {/* Accessible Lightbox Modal */}
      {activeLightboxItem && lightboxIndex !== null ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={activeLightboxItem.title}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#10291F]/94 p-4 backdrop-blur-sm sm:p-8"
          onClick={() => setLightboxIndex(null)}
        >
          <div
            className="relative flex max-h-[90vh] w-full max-w-5xl flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-4 flex items-center justify-between text-[#F8F6EF]">
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#DFC57B]">
                  {activeLightboxItem.category}
                </p>
                <p className="mt-0.5 font-serif text-[20px] sm:text-[22px]">
                  {activeLightboxItem.title}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setLightboxIndex(null)}
                aria-label="Close lightbox"
                className="inline-flex h-11 w-11 items-center justify-center border border-[#A88A36]/40 text-[#F8F6EF] transition-colors duration-200 hover:border-[#DFC57B] hover:text-[#DFC57B]"
              >
                <X className="h-5 w-5" strokeWidth={1.6} />
              </button>
            </div>

            <div className="relative flex items-center justify-center overflow-hidden border border-[#A88A36]/30 bg-[#0B1E16]">
              <img
                src={activeLightboxItem.media.src}
                alt={activeLightboxItem.media.alt}
                referrerPolicy="no-referrer"
                className="max-h-[70vh] w-full object-contain"
              />

              {visibleItems.length > 1 ? (
                <>
                  <button
                    type="button"
                    onClick={() =>
                      setLightboxIndex(
                        (lightboxIndex - 1 + visibleItems.length) %
                          visibleItems.length,
                      )
                    }
                    aria-label="Previous image"
                    className="absolute left-3 inline-flex h-11 w-11 items-center justify-center border border-[#F8F6EF]/25 bg-[#10291F]/75 text-[#FFFFFF] transition-colors duration-200 hover:border-[#A88A36] hover:text-[#DFC57B]"
                  >
                    <ChevronLeft className="h-5 w-5" strokeWidth={1.6} />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setLightboxIndex((lightboxIndex + 1) % visibleItems.length)
                    }
                    aria-label="Next image"
                    className="absolute right-3 inline-flex h-11 w-11 items-center justify-center border border-[#F8F6EF]/25 bg-[#10291F]/75 text-[#FFFFFF] transition-colors duration-200 hover:border-[#A88A36] hover:text-[#DFC57B]"
                  >
                    <ChevronRight className="h-5 w-5" strokeWidth={1.6} />
                  </button>
                </>
              ) : null}
            </div>

            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-[11.5px] text-[#F8F6EF]/68">
              <span>
                {activeLightboxItem.media.isIllustrativeMood
                  ? 'Illustrative hospitality mood · Replace with verified Sambodhi Retreat photography'
                  : activeLightboxItem.media.alt}
              </span>
              <span className="tabular-nums tracking-[0.14em]">
                {String(lightboxIndex + 1).padStart(2, '0')} /{' '}
                {String(visibleItems.length).padStart(2, '0')}
              </span>
            </div>
          </div>
        </div>
      ) : null}
    </section>
  );
};
