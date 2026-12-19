import React, { useEffect, useState } from 'react';
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Expand,
  MapPin,
  Navigation,
  Phone,
  X,
} from 'lucide-react';
import {
  OVERVIEW_GALLERY_CATEGORIES,
  OVERVIEW_GALLERY_ITEMS,
  OverviewGalleryCategory,
} from '../../data/resortOverview';
import { useCms } from '../../context/CmsContext';
import { isDefaultMoodAsset, resolveSiteMediaSlot } from '../../data/cmsDefaults';
import { RESORT_CONTACT } from '../../data/homepage';
import { isSafePublicUrl } from '../../lib/firebase';
import { Reveal } from '../home/Reveal';

interface ResortOverviewGalleryAndLocationProps {
  onNavigate: (href: string) => void;
}

const ASPECT_CYCLE = [
  'aspect-[16/10]',
  'aspect-[3/4]',
  'aspect-[4/3]',
  'aspect-[4/5]',
  'aspect-[4/3]',
  'aspect-[16/10]',
];

export const ResortOverviewGalleryAndLocation: React.FC<
  ResortOverviewGalleryAndLocationProps
> = ({ onNavigate }) => {
  const { siteMedia, gallery, global } = useCms();
  const closingMedia = resolveSiteMediaSlot(siteMedia, 'overviewClosing');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  const customLiveImages = gallery.filter(
    (item) =>
      item.mediaType !== 'video' &&
      Boolean(item.url) &&
      isSafePublicUrl(item.url) &&
      !isDefaultMoodAsset(item.url),
  );

  const useLiveGallery = customLiveImages.length > 0;

  const normalizedItems = useLiveGallery
    ? customLiveImages.map((item, idx) => ({
        id: item.id,
        title: item.title,
        category: item.category || 'Resort Grounds',
        aspectClass: ASPECT_CYCLE[idx % ASPECT_CYCLE.length],
        media: {
          src: item.url,
          alt: item.altText || item.title,
          isIllustrativeMood: isDefaultMoodAsset(item.url),
        },
      }))
    : OVERVIEW_GALLERY_ITEMS;

  const filterCategories: string[] = useLiveGallery
    ? [
        'All',
        ...Array.from(
          new Set(normalizedItems.map((item) => item.category).filter(Boolean)),
        ),
      ]
    : OVERVIEW_GALLERY_CATEGORIES;

  const activeCategory = filterCategories.includes(selectedCategory)
    ? selectedCategory
    : 'All';

  const visibleItems =
    activeCategory === 'All'
      ? normalizedItems
      : normalizedItems.filter((item) => item.category === activeCategory);

  const hasMoodPreview = visibleItems.some(
    (item) => item.media.isIllustrativeMood,
  );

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

  const apiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY as string | undefined;

  const embedUrl = apiKey
    ? `https://www.google.com/maps/embed/v1/place?${new URLSearchParams({
        key: apiKey,
        q: RESORT_CONTACT.mapPlaceQuery,
        region: 'IN',
        language: 'en',
        solution_id: 'gmp_mcp_codeassist_v1_aistudio',
      }).toString()}`
    : null;

  return (
    <>
      {/* SECTION 7 — RESORT PHOTOGRAPHY GALLERY */}
      <section
        aria-labelledby="overview-gallery-heading"
        className="border-b border-[#173D32]/10 bg-[#F8F6EF] py-20 md:py-28 lg:py-32"
      >
        <div className="mx-auto max-w-[1440px] px-6 sm:px-8 lg:px-12">
          <Reveal className="flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
            <div className="max-w-2xl">
              <p className="text-[11px] font-semibold uppercase tracking-[0.26em] text-[#A88A36]">
                Resort Photography Gallery
              </p>
              <h2
                id="overview-gallery-heading"
                className="mt-3.5 font-serif text-[clamp(2rem,3.4vw,3.15rem)] font-normal leading-[1.16] text-[#10291F] [text-wrap:balance]"
              >
                Explore Every Corner
              </h2>
            </div>

            <div
              role="tablist"
              aria-label="Filter resort overview gallery"
              className="flex flex-wrap items-center gap-1.5"
            >
              {filterCategories.map((category) => {
                const isSelected = activeCategory === category;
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
                    className={`min-h-[38px] border px-3.5 py-1.5 text-[10.5px] font-medium uppercase tracking-[0.13em] whitespace-nowrap transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A88A36] ${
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

          {/* Responsive Masonry Grid */}
          <div className="mt-12 columns-1 gap-6 space-y-6 sm:columns-2 lg:columns-3">
            {visibleItems.map((item, idx) => (
              <div key={item.id} className="break-inside-avoid">
                <button
                  type="button"
                  onClick={() => setLightboxIndex(idx)}
                  aria-label={`Preview ${item.title} (${item.category}) full-screen`}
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

                  <div className="absolute inset-0 flex flex-col justify-between bg-gradient-to-t from-[#10291F]/88 via-[#10291F]/16 to-transparent p-5 opacity-0 transition-opacity duration-300 group-hover:opacity-100 group-focus-visible:opacity-100">
                    <div className="flex justify-end">
                      <span className="inline-flex h-9 w-9 items-center justify-center border border-[#F8F6EF]/40 bg-[#10291F]/60 text-[#FFFFFF]">
                        <Expand className="h-4 w-4" strokeWidth={1.6} aria-hidden="true" />
                      </span>
                    </div>
                    <div>
                      <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#DFC57B]">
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

          {hasMoodPreview ? (
            <p className="mt-8 text-center text-[12px] text-[#292B28]/55">
              Illustrative hospitality mood previews displayed until official Sambodhi Retreat photography is uploaded.
            </p>
          ) : null}
        </div>
      </section>

      {/* SECTION 8 — LOCATION & GETTING HERE */}
      <section
        aria-labelledby="find-your-way-heading"
        className="bg-[#FFFFFF] py-20 md:py-28 lg:py-32"
      >
        <div className="mx-auto max-w-[1440px] px-6 sm:px-8 lg:px-12">
          <div className="grid grid-cols-1 items-stretch gap-10 lg:grid-cols-12 lg:gap-12">
            <Reveal className="flex flex-col justify-between border border-[#173D32]/12 bg-[#F8F6EF] p-8 sm:p-10 lg:col-span-5 lg:p-12">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.26em] text-[#A88A36]">
                  Location &amp; Getting Here
                </p>

                <h2
                  id="find-your-way-heading"
                  className="mt-3.5 font-serif text-[clamp(1.95rem,3.1vw,2.85rem)] font-normal leading-[1.18] text-[#10291F] [text-wrap:balance]"
                >
                  Find Your Way to Sambodhi
                </h2>

                <div className="my-6 h-px w-14 bg-[#A88A36]" aria-hidden="true" />

                <div className="space-y-5">
                  <div className="flex items-start gap-3.5">
                    <MapPin
                      className="mt-1 h-4 w-4 shrink-0 text-[#A88A36]"
                      strokeWidth={1.7}
                      aria-hidden="true"
                    />
                    <div>
                      <p className="font-serif text-[19px] font-normal text-[#10291F]">
                        {global.siteName || RESORT_CONTACT.brandName}
                      </p>
                      <p className="mt-1 font-[family-name:var(--font-body)] text-[14.5px] leading-[1.7] text-[#292B28]/78">
                        {global.fullAddress || RESORT_CONTACT.fullAddress}.
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3.5 border-t border-[#173D32]/10 pt-5">
                    <Phone
                      className="h-4 w-4 shrink-0 text-[#A88A36]"
                      strokeWidth={1.7}
                      aria-hidden="true"
                    />
                    <div>
                      <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#A88A36]">
                        Direct Telephone
                      </p>
                      <a
                        href={global.phoneHref || RESORT_CONTACT.phoneHref}
                        className="mt-0.5 inline-block font-[family-name:var(--font-body)] text-[15.5px] font-medium tabular-nums text-[#10291F] transition-colors duration-200 hover:text-[#A88A36]"
                      >
                        {global.phoneDisplay || RESORT_CONTACT.phoneDisplay}
                      </a>
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-9 space-y-3 border-t border-[#173D32]/12 pt-7">
                <a
                  href={RESORT_CONTACT.directionsHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group relative flex min-h-[48px] w-full items-center justify-center gap-2.5 overflow-hidden border border-[#A88A36] bg-[#A88A36] px-6 py-3 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#10291F] transition-colors duration-300 hover:border-[#173D32] hover:text-[#FFFFFF] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#173D32]"
                >
                  <span
                    aria-hidden="true"
                    className="absolute inset-0 -translate-x-full bg-[#173D32] transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-x-0"
                  />
                  <Navigation
                    className="relative z-10 h-3.5 w-3.5"
                    strokeWidth={1.8}
                    aria-hidden="true"
                  />
                  <span className="relative z-10">GET DIRECTIONS</span>
                </a>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <a
                    href={global.phoneHref || RESORT_CONTACT.phoneHref}
                    className="inline-flex min-h-[46px] items-center justify-center gap-2 border border-[#173D32]/25 bg-[#FFFFFF] px-4 py-2.5 text-[10.5px] font-semibold uppercase tracking-[0.16em] text-[#173D32] whitespace-nowrap transition-colors duration-200 hover:border-[#173D32] hover:bg-[#173D32] hover:text-[#FFFFFF] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A88A36]"
                  >
                    <Phone
                      className="h-3.5 w-3.5 text-[#A88A36]"
                      strokeWidth={1.75}
                      aria-hidden="true"
                    />
                    <span>CALL NOW</span>
                  </a>

                  <a
                    href="/contact"
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate('/contact');
                    }}
                    className="inline-flex min-h-[46px] items-center justify-center border border-[#173D32]/25 bg-[#FFFFFF] px-4 py-2.5 text-[10.5px] font-semibold uppercase tracking-[0.16em] text-[#173D32] whitespace-nowrap transition-colors duration-200 hover:border-[#173D32] hover:bg-[#173D32] hover:text-[#FFFFFF] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A88A36]"
                  >
                    CONTACT US
                  </a>
                </div>
              </div>
            </Reveal>

            <Reveal delayMs={100} className="lg:col-span-7">
              <div className="h-[420px] w-full overflow-hidden border border-[#173D32]/15 bg-[#F8F6EF] lg:h-full lg:min-h-[480px]">
                {embedUrl ? (
                  <iframe
                    title="Sambodhi Retreat — Verified Google Maps Location"
                    src={embedUrl}
                    width="600"
                    height="450"
                    loading="lazy"
                    allowFullScreen
                    referrerPolicy="strict-origin-when-cross-origin"
                    className="h-full w-full border-0"
                  />
                ) : (
                  <div className="flex h-full flex-col items-center justify-center p-8 text-center">
                    <MapPin
                      className="h-8 w-8 text-[#A88A36]"
                      strokeWidth={1.4}
                      aria-hidden="true"
                    />
                    <p className="mt-4 font-serif text-[22px] text-[#10291F]">
                      {RESORT_CONTACT.brandName}
                    </p>
                    <p className="mt-2 max-w-md text-[14px] text-[#292B28]/72">
                      {RESORT_CONTACT.fullAddress}
                    </p>
                    <a
                      href={RESORT_CONTACT.directionsHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-6 inline-flex items-center gap-2 border border-[#173D32] px-6 py-2.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#173D32] hover:bg-[#173D32] hover:text-[#FFFFFF]"
                    >
                      OPEN IN GOOGLE MAPS
                    </a>
                  </div>
                )}
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* SECTION 9 — FINAL CONVERSION SECTION */}
      <section
        aria-labelledby="overview-final-cta-heading"
        className="relative overflow-hidden bg-[#10291F] py-24 text-[#FFFFFF] md:py-32 lg:py-36"
      >
        <div aria-hidden="true" className="absolute inset-0">
          <img
            src={closingMedia.src}
            alt={closingMedia.alt}
            referrerPolicy="no-referrer"
            loading="lazy"
            className="h-full w-full object-cover object-center"
          />
          <div className="absolute inset-0 bg-[#10291F]/76" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#10291F] via-transparent to-[#10291F]/65" />
        </div>

        <Reveal className="relative z-10 mx-auto max-w-3xl px-6 text-center sm:px-8">
          <p className="text-[11px] font-semibold uppercase tracking-[0.3em] text-[#DFC57B]">
            Sambodhi Retreat
          </p>

          <h2
            id="overview-final-cta-heading"
            className="mt-4 font-serif text-[clamp(2.25rem,4.4vw,3.8rem)] font-normal leading-[1.12] text-[#FFFFFF] [text-wrap:balance]"
          >
            Your Next Memorable Escape Begins Here.
          </h2>

          <div className="mx-auto my-7 h-px w-14 bg-[#A88A36]" aria-hidden="true" />

          <p className="mx-auto max-w-xl font-[family-name:var(--font-body)] text-[15.5px] sm:text-[16.5px] font-light leading-[1.78] text-[#F8F6EF]/88">
            Discover the spaces, experiences and hospitality of Sambodhi Retreat.
          </p>

          <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
            <a
              href="/book-your-stay"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/book-your-stay');
              }}
              className="group relative inline-flex min-h-[52px] items-center gap-3 overflow-hidden border border-[#A88A36] bg-[#A88A36] px-8 py-3.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#10291F] whitespace-nowrap transition-colors duration-300 hover:border-[#F8F6EF] hover:text-[#FFFFFF] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#F8F6EF]"
            >
              <span
                aria-hidden="true"
                className="absolute inset-0 -translate-x-full bg-[#173D32] transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-x-0"
              />
              <span className="relative z-10">RESERVE YOUR STAY</span>
              <ArrowRight
                className="relative z-10 h-3.5 w-3.5 transition-transform duration-250 group-hover:translate-x-1"
                strokeWidth={1.85}
                aria-hidden="true"
              />
            </a>

            <a
              href="/accommodation"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/accommodation');
              }}
              className="inline-flex min-h-[52px] items-center border border-[#F8F6EF]/45 bg-[#10291F]/30 px-8 py-3.5 text-[11px] font-medium uppercase tracking-[0.2em] text-[#FFFFFF] whitespace-nowrap backdrop-blur-[2px] transition-colors duration-250 hover:border-[#A88A36] hover:bg-[#10291F]/65 hover:text-[#DFC57B] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#A88A36]"
            >
              <span>EXPLORE ACCOMMODATION</span>
            </a>
          </div>
        </Reveal>
      </section>

      {/* Accessible Full-Screen Lightbox */}
      {activeLightboxItem && lightboxIndex !== null ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={activeLightboxItem.title}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#10291F]/95 p-4 backdrop-blur-sm sm:p-8"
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
                  ? 'Illustrative sanctuary mood preview · Replace with verified Sambodhi Retreat photography'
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
    </>
  );
};
