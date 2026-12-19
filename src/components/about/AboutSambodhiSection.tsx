import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Expand,
  X,
} from 'lucide-react';
import {
  ARCHITECTURE_GALLERY_ITEMS,
  ARCHITECTURE_HIGHLIGHTS,
  CRAFTSMANSHIP_DETAILS,
} from '../../data/aboutSambodhi';
import { useCms } from '../../context/CmsContext';
import { resolveSiteMediaSlot } from '../../data/cmsDefaults';
import { Reveal } from '../home/Reveal';

interface AboutSambodhiSectionProps {
  onNavigate: (href: string) => void;
}

export const AboutSambodhiSection: React.FC<AboutSambodhiSectionProps> = ({
  onNavigate,
}) => {
  const { siteMedia } = useCms();
  const archHeroMedia = resolveSiteMediaSlot(siteMedia, 'aboutArchitectureHero');
  const archSplitMedia = resolveSiteMediaSlot(siteMedia, 'aboutArchitectureSplit');
  const landscapeMainMedia = resolveSiteMediaSlot(siteMedia, 'aboutLandscapeMain');
  const landscapePoolMedia = resolveSiteMediaSlot(siteMedia, 'aboutLandscapePool');

  const heroContainerRef = useRef<HTMLDivElement>(null);
  const [parallaxY, setParallaxY] = useState(0);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  // Gentle scroll-linked architectural hero parallax respecting reduced-motion
  useEffect(() => {
    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches;
    if (prefersReducedMotion) return;

    let rafId: number | null = null;
    const updateParallax = () => {
      rafId = null;
      const node = heroContainerRef.current;
      if (!node) return;
      const rect = node.getBoundingClientRect();
      const viewportHeight = window.innerHeight || 800;
      if (rect.bottom < 0 || rect.top > viewportHeight) return;
      const progress = (viewportHeight - rect.top) / (viewportHeight + rect.height);
      const offset = Math.round((progress - 0.5) * 64);
      setParallaxY(offset);
    };

    const onScroll = () => {
      if (rafId === null) {
        rafId = window.requestAnimationFrame(updateParallax);
      }
    };

    updateParallax();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (rafId !== null) window.cancelAnimationFrame(rafId);
    };
  }, []);

  // Accessible Lightbox keyboard controls and scroll lock
  useEffect(() => {
    if (lightboxIndex === null) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setLightboxIndex(null);
      } else if (event.key === 'ArrowRight') {
        setLightboxIndex((prev) =>
          prev === null
            ? null
            : (prev + 1) % ARCHITECTURE_GALLERY_ITEMS.length,
        );
      } else if (event.key === 'ArrowLeft') {
        setLightboxIndex((prev) =>
          prev === null
            ? null
            : (prev - 1 + ARCHITECTURE_GALLERY_ITEMS.length) %
              ARCHITECTURE_GALLERY_ITEMS.length,
        );
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [lightboxIndex]);

  const activeLightboxItem =
    lightboxIndex !== null
      ? ARCHITECTURE_GALLERY_ITEMS[lightboxIndex] ?? null
      : null;

  const scrollToOurStory = () => {
    const el = document.getElementById('our-story');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } else {
      onNavigate('/about#our-story');
    }
  };

  return (
    <div id="about-sambodhi" className="scroll-mt-24">
      {/* 2. SECTION INTRODUCTION */}
      <section
        aria-labelledby="about-sambodhi-intro-heading"
        className="border-t border-[#173D32]/10 bg-[#F8F6EF] pt-20 pb-16 md:pt-28 md:pb-20 lg:pt-32 lg:pb-24"
      >
        <div className="mx-auto max-w-[1440px] px-6 sm:px-8 lg:px-12">
          <Reveal className="mx-auto max-w-3xl text-center">
            <p className="text-[11px] font-semibold uppercase tracking-[0.3em] text-[#A88A36]">
              About Sambodhi
            </p>

            <h2
              id="about-sambodhi-intro-heading"
              className="mt-4 font-serif text-[clamp(2.2rem,4vw,3.65rem)] font-normal leading-[1.13] tracking-[-0.01em] text-[#10291F] [text-wrap:balance]"
            >
              Architecture in Harmony with Nature
            </h2>

            <div className="mx-auto my-7 h-px w-16 bg-[#A88A36]" aria-hidden="true" />

            <p className="mx-auto max-w-2xl font-[family-name:var(--font-body)] text-[15.5px] sm:text-[17px] font-normal leading-[1.82] text-[#292B28]/78">
              Discover a thoughtfully presented retreat where architectural character, natural surroundings and a sense of calm come together.
            </p>
          </Reveal>
        </div>
      </section>

      {/* 3. ARCHITECTURAL HERO */}
      <section aria-label="Sambodhi Retreat Architectural Showcase" className="bg-[#10291F]">
        <div
          ref={heroContainerRef}
          className="relative h-[58vh] min-h-[420px] md:h-[68vh] lg:h-[76vh] max-h-[780px] w-full overflow-hidden"
        >
          <img
            src={archHeroMedia.src}
            alt={archHeroMedia.alt}
            referrerPolicy="no-referrer"
            loading="lazy"
            style={{
              transform: `translate3d(0, ${parallaxY}px, 0) scale(1.12)`,
            }}
            className="h-full w-full object-cover object-center will-change-transform"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-[#10291F]/65 via-transparent to-[#10291F]/25"
          />

          <div className="absolute bottom-0 left-0 right-0 mx-auto flex max-w-[1440px] flex-wrap items-end justify-between gap-4 px-6 pb-8 sm:px-8 lg:px-12 lg:pb-10">
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.26em] text-[#DFC57B]">
                Architectural Serenity
              </p>
              <p className="mt-1.5 font-serif text-[20px] sm:text-[24px] font-normal text-[#FFFFFF]">
                Shaped by Local Landscape and Calm Proportions
              </p>
            </div>
            {archHeroMedia.isIllustrative ? (
              <p className="text-[10.5px] tracking-[0.06em] text-[#F8F6EF]/65">
                Illustrative architectural mood · Ready for verified property photography
              </p>
            ) : null}
          </div>
        </div>
      </section>

      {/* 4. ARCHITECTURE & DESIGN — EDITORIAL SPLIT */}
      <section
        aria-labelledby="the-architecture-heading"
        className="bg-[#FFFFFF] py-20 md:py-28 lg:py-32"
      >
        <div className="mx-auto max-w-[1440px] px-6 sm:px-8 lg:px-12">
          <div className="grid grid-cols-1 items-stretch gap-12 lg:grid-cols-12 lg:gap-16">
            {/* LEFT: Large Architectural Photograph */}
            <Reveal className="lg:col-span-6">
              <div className="group relative h-full min-h-[380px] overflow-hidden border border-[#173D32]/12 bg-[#F8F6EF] lg:min-h-[580px]">
                <img
                  src={archSplitMedia.src}
                  alt={archSplitMedia.alt}
                  referrerPolicy="no-referrer"
                  loading="lazy"
                  className="h-full w-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.04]"
                />
              </div>
            </Reveal>

            {/* RIGHT: Architecture Narrative & Three Design Highlights */}
            <Reveal
              delayMs={110}
              className="flex flex-col justify-center lg:col-span-6 lg:pl-4"
            >
              <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-[#A88A36]">
                The Architecture
              </p>

              <h3
                id="the-architecture-heading"
                className="mt-4 font-serif text-[clamp(2rem,3.3vw,3.1rem)] font-normal leading-[1.16] text-[#10291F] [text-wrap:balance]"
              >
                Designed to Feel at One with the Surroundings
              </h3>

              <div className="my-7 h-px w-14 bg-[#A88A36]" aria-hidden="true" />

              <p className="max-w-[540px] font-[family-name:var(--font-body)] text-[15.5px] font-normal leading-[1.82] text-[#292B28]/78">
                Explore the architectural character of Sambodhi Retreat through its spaces, materials and relationship with the surrounding landscape.
              </p>

              {/* Three Editorial Design Highlights */}
              <div className="mt-9 divide-y divide-[#A88A36]/28 border-y border-[#A88A36]/28">
                {ARCHITECTURE_HIGHLIGHTS.map((item) => (
                  <div
                    key={item.number}
                    className="grid grid-cols-12 items-baseline gap-4 py-5"
                  >
                    <span className="col-span-2 tabular-nums font-serif text-[14px] tracking-[0.14em] text-[#A88A36]">
                      {item.number}.
                    </span>
                    <div className="col-span-10">
                      <h4 className="font-serif text-[20px] font-normal text-[#10291F]">
                        {item.title}
                      </h4>
                      <p className="mt-1.5 font-[family-name:var(--font-body)] text-[14px] leading-[1.7] text-[#292B28]/74">
                        {item.description}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* 5. INSPIRED BY THE LANDSCAPE */}
      <section
        aria-labelledby="landscape-heading"
        className="border-y border-[#173D32]/10 bg-[#F8F6EF] py-20 md:py-28 lg:py-32"
      >
        <div className="mx-auto max-w-[1440px] px-6 sm:px-8 lg:px-12">
          <Reveal className="max-w-2xl">
            <p className="text-[11px] font-semibold uppercase tracking-[0.26em] text-[#A88A36]">
              Inspired by the Landscape
            </p>
            <h3
              id="landscape-heading"
              className="mt-3.5 font-serif text-[clamp(2rem,3.3vw,3.1rem)] font-normal leading-[1.16] text-[#10291F] [text-wrap:balance]"
            >
              Where the Landscape Shapes the Experience
            </h3>
            <div className="my-6 h-px w-14 bg-[#A88A36]" aria-hidden="true" />
            <p className="font-[family-name:var(--font-body)] text-[15.5px] font-normal leading-[1.82] text-[#292B28]/78">
              Experience the relationship between the retreat&apos;s built environment and its surrounding landscape through carefully composed architectural spaces and outdoor views.
            </p>
          </Reveal>

          {/* Large Landscape Image + Supporting Detail Image & Editorial Caption */}
          <div className="mt-12 grid grid-cols-1 items-stretch gap-8 lg:grid-cols-12 lg:gap-10">
            <Reveal className="lg:col-span-8">
              <figure className="group h-full">
                <div className="aspect-[16/10] w-full overflow-hidden border border-[#173D32]/12 bg-[#10291F] lg:h-[520px] lg:aspect-auto">
                  <img
                    src={landscapeMainMedia.src}
                    alt={landscapeMainMedia.alt}
                    referrerPolicy="no-referrer"
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.03]"
                  />
                </div>
                <figcaption className="mt-3.5 flex items-center justify-between text-[12px] text-[#292B28]/62">
                  <span>Shaded pathways and layered foliage framing calm outdoor views.</span>
                  <span className="hidden tabular-nums tracking-[0.14em] text-[#A88A36] sm:inline">
                    FIG. 01
                  </span>
                </figcaption>
              </figure>
            </Reveal>

            <Reveal
              delayMs={120}
              className="flex flex-col justify-between lg:col-span-4"
            >
              <figure className="group">
                <div className="aspect-[4/3] w-full overflow-hidden border border-[#173D32]/12 bg-[#10291F]">
                  <img
                    src={landscapePoolMedia.src}
                    alt={landscapePoolMedia.alt}
                    referrerPolicy="no-referrer"
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.04]"
                  />
                </div>
                <figcaption className="mt-3 text-[12px] text-[#292B28]/62">
                  Water and greenery meeting in quiet, sheltered outdoor courtyards.
                </figcaption>
              </figure>

              <div className="mt-8 border-t border-[#A88A36]/45 pt-6">
                <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-[#A88A36]">
                  Architectural Note
                </p>
                <p className="mt-2.5 font-serif text-[19px] font-normal italic leading-[1.55] text-[#10291F]">
                  “Every opening, veranda, and pathway invites the outdoors in—letting daylight, shade, and greenery set the pace of the day.”
                </p>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* 6. MATERIALS & CRAFTSMANSHIP — ASYMMETRIC FOUR-IMAGE GRID */}
      <section
        aria-labelledby="materials-heading"
        className="bg-[#FFFFFF] py-20 md:py-28 lg:py-32"
      >
        <div className="mx-auto max-w-[1440px] px-6 sm:px-8 lg:px-12">
          <Reveal className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div className="max-w-2xl">
              <p className="text-[11px] font-semibold uppercase tracking-[0.26em] text-[#A88A36]">
                Materials & Craftsmanship
              </p>
              <h3
                id="materials-heading"
                className="mt-3.5 font-serif text-[clamp(2rem,3.3vw,3.1rem)] font-normal leading-[1.16] text-[#10291F] [text-wrap:balance]"
              >
                Beauty in Every Detail
              </h3>
            </div>
            <p className="max-w-sm font-[family-name:var(--font-body)] text-[14px] leading-[1.7] text-[#292B28]/68">
              A quiet visual study of forms, natural textures, outdoor retreats, and composed interior finishes.
            </p>
          </Reveal>

          <div className="mt-12 grid grid-cols-1 gap-7 md:grid-cols-2 lg:grid-cols-12 lg:gap-8">
            {CRAFTSMANSHIP_DETAILS.map((item, idx) => (
              <Reveal key={item.id} delayMs={idx * 70} className={item.spanClass}>
                <figure className="group flex h-full flex-col border border-[#173D32]/12 bg-[#FFFFFF]">
                  <div
                    className={`relative w-full overflow-hidden bg-[#173D32]/8 ${item.aspectClass} min-h-[260px]`}
                  >
                    <img
                      src={item.media.src}
                      alt={item.media.alt}
                      referrerPolicy="no-referrer"
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.05]"
                    />
                  </div>
                  <figcaption className="flex flex-col justify-between p-6">
                    <div className="flex items-baseline justify-between gap-3">
                      <h4 className="font-serif text-[21px] font-normal text-[#10291F]">
                        {item.category}
                      </h4>
                      <span className="tabular-nums text-[10.5px] font-semibold tracking-[0.18em] text-[#A88A36]">
                        {item.number}
                      </span>
                    </div>
                    <p className="mt-2 font-[family-name:var(--font-body)] text-[13.5px] leading-[1.68] text-[#292B28]/72">
                      {item.caption}
                    </p>
                  </figcaption>
                </figure>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* 7. ARCHITECTURE GALLERY — RESPONSIVE MASONRY + LIGHTBOX */}
      <section
        aria-labelledby="architecture-gallery-heading"
        className="border-t border-[#173D32]/10 bg-[#F8F6EF] py-20 md:py-28 lg:py-32"
      >
        <div className="mx-auto max-w-[1440px] px-6 sm:px-8 lg:px-12">
          <Reveal className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div className="max-w-2xl">
              <p className="text-[11px] font-semibold uppercase tracking-[0.26em] text-[#A88A36]">
                Architecture Gallery
              </p>
              <h3
                id="architecture-gallery-heading"
                className="mt-3.5 font-serif text-[clamp(2rem,3.3vw,3.1rem)] font-normal leading-[1.16] text-[#10291F] [text-wrap:balance]"
              >
                Perspectives Across the Sanctuary
              </h3>
            </div>
            <p className="text-[12px] tracking-[0.06em] text-[#173D32]/65">
              Select any photograph to inspect full-size details
            </p>
          </Reveal>

          <div className="mt-12 columns-1 gap-6 space-y-6 sm:columns-2 lg:columns-3">
            {ARCHITECTURE_GALLERY_ITEMS.map((item, idx) => (
              <div key={item.id} className="break-inside-avoid">
                <button
                  type="button"
                  onClick={() => setLightboxIndex(idx)}
                  aria-label={`Open ${item.title} (${item.category}) full-size`}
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

                  <div className="absolute inset-0 flex flex-col justify-between bg-gradient-to-t from-[#10291F]/88 via-[#10291F]/18 to-transparent p-5 opacity-0 transition-opacity duration-300 group-hover:opacity-100 group-focus-visible:opacity-100">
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
        </div>
      </section>

      {/* 8. CLOSING EXPERIENCE — DARK FOREST GREEN */}
      <section
        aria-labelledby="about-sambodhi-closing-heading"
        className="border-y border-[#A88A36]/30 bg-[#173D32] py-20 text-[#FFFFFF] md:py-28"
      >
        <Reveal className="mx-auto max-w-3xl px-6 text-center sm:px-8">
          <p className="text-[11px] font-semibold uppercase tracking-[0.3em] text-[#DFC57B]">
            Architectural Serenity
          </p>

          <h3
            id="about-sambodhi-closing-heading"
            className="mt-4 font-serif text-[clamp(2.1rem,4vw,3.45rem)] font-normal leading-[1.14] text-[#FFFFFF] [text-wrap:balance]"
          >
            Discover the Beauty of Sambodhi
          </h3>

          <div className="mx-auto my-7 h-px w-14 bg-[#A88A36]" aria-hidden="true" />

          <p className="mx-auto max-w-xl font-[family-name:var(--font-body)] text-[15.5px] font-light leading-[1.8] text-[#F8F6EF]/86">
            Explore the spaces, surroundings and experiences that make your visit memorable.
          </p>

          <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
            <a
              href="/accommodation"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/accommodation');
              }}
              className="group relative inline-flex min-h-[50px] items-center gap-3 overflow-hidden border border-[#A88A36] bg-[#A88A36] px-8 py-3.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#10291F] whitespace-nowrap transition-colors duration-300 hover:border-[#F8F6EF] hover:text-[#FFFFFF] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#F8F6EF]"
            >
              <span
                aria-hidden="true"
                className="absolute inset-0 -translate-x-full bg-[#10291F] transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-x-0"
              />
              <span className="relative z-10">EXPLORE ACCOMMODATION</span>
              <ArrowRight
                className="relative z-10 h-3.5 w-3.5 transition-transform duration-250 group-hover:translate-x-1"
                strokeWidth={1.85}
                aria-hidden="true"
              />
            </a>

            <button
              type="button"
              onClick={scrollToOurStory}
              className="inline-flex min-h-[50px] items-center border border-[#F8F6EF]/45 bg-transparent px-8 py-3.5 text-[11px] font-medium uppercase tracking-[0.18em] text-[#FFFFFF] whitespace-nowrap transition-colors duration-250 hover:border-[#DFC57B] hover:bg-[#10291F]/55 hover:text-[#DFC57B] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#A88A36]"
            >
              OUR STORY
            </button>
          </div>
        </Reveal>
      </section>

      {/* Accessible Full-Size Architecture Lightbox */}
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
                aria-label="Close architecture lightbox"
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

              <button
                type="button"
                onClick={() =>
                  setLightboxIndex(
                    (lightboxIndex - 1 + ARCHITECTURE_GALLERY_ITEMS.length) %
                      ARCHITECTURE_GALLERY_ITEMS.length,
                  )
                }
                aria-label="Previous architecture image"
                className="absolute left-3 inline-flex h-11 w-11 items-center justify-center border border-[#F8F6EF]/25 bg-[#10291F]/75 text-[#FFFFFF] transition-colors duration-200 hover:border-[#A88A36] hover:text-[#DFC57B]"
              >
                <ChevronLeft className="h-5 w-5" strokeWidth={1.6} />
              </button>

              <button
                type="button"
                onClick={() =>
                  setLightboxIndex(
                    (lightboxIndex + 1) % ARCHITECTURE_GALLERY_ITEMS.length,
                  )
                }
                aria-label="Next architecture image"
                className="absolute right-3 inline-flex h-11 w-11 items-center justify-center border border-[#F8F6EF]/25 bg-[#10291F]/75 text-[#FFFFFF] transition-colors duration-200 hover:border-[#A88A36] hover:text-[#DFC57B]"
              >
                <ChevronRight className="h-5 w-5" strokeWidth={1.6} />
              </button>
            </div>

            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-[11.5px] text-[#F8F6EF]/68">
              <span>
                {activeLightboxItem.media.isIllustrativeMood
                  ? 'Illustrative architectural mood · Replace with verified Sambodhi Retreat photography'
                  : activeLightboxItem.media.alt}
              </span>
              <span className="tabular-nums tracking-[0.14em]">
                {String(lightboxIndex + 1).padStart(2, '0')} /{' '}
                {String(ARCHITECTURE_GALLERY_ITEMS.length).padStart(2, '0')}
              </span>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
};
