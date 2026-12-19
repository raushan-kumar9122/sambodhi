import React, { useEffect, useState } from 'react';
import { ArrowRight, ChevronDown } from 'lucide-react';
import { useCms } from '../../context/CmsContext';
import { DEFAULT_SITE_MEDIA, isDefaultMoodAsset } from '../../data/cmsDefaults';

interface HeroSectionProps {
  onNavigate: (href: string) => void;
}

export const HeroSection: React.FC<HeroSectionProps> = ({ onNavigate }) => {
  const { siteMedia, getPageBySlug } = useCms();
  const [parallaxOffset, setParallaxOffset] = useState(0);
  const [isLoaded, setIsLoaded] = useState(false);

  const homePage = getPageBySlug('/');
  const heroSrc =
    siteMedia.homeHero?.url && !isDefaultMoodAsset(siteMedia.homeHero.url)
      ? siteMedia.homeHero.url
      : homePage?.heroImage && !isDefaultMoodAsset(homePage.heroImage)
        ? homePage.heroImage
        : siteMedia.homeHero?.url || homePage?.heroImage || DEFAULT_SITE_MEDIA.homeHero.url;
  const heroAlt = siteMedia.homeHero?.alt || DEFAULT_SITE_MEDIA.homeHero.alt;
  const isIllustrative = isDefaultMoodAsset(heroSrc);

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => setIsLoaded(true));
    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches;

    if (prefersReducedMotion) {
      return () => window.cancelAnimationFrame(frame);
    }

    let rafId: number | null = null;
    const onScroll = () => {
      if (rafId !== null) return;
      rafId = window.requestAnimationFrame(() => {
        rafId = null;
        const y = Math.min(window.scrollY, 700);
        setParallaxOffset(Math.round(y * 0.18));
      });
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener('scroll', onScroll);
      if (rafId !== null) window.cancelAnimationFrame(rafId);
    };
  }, []);

  const scrollToSection = (sectionId: string) => {
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <section
      aria-label="Welcome to Sambodhi Retreat"
      className="relative flex min-h-[calc(100vh-70px)] md:min-h-[calc(94vh-128px)] lg:min-h-[90vh] w-full items-center overflow-hidden bg-[#10291F]"
    >
      {/* Background Photograph with Gentle Parallax & Reveal */}
      <div
        aria-hidden="true"
        className="absolute inset-0 overflow-hidden"
      >
        <img
          src={heroSrc}
          alt={heroAlt}
          referrerPolicy="no-referrer"
          fetchPriority="high"
          style={{
            transform: `translate3d(0, ${parallaxOffset}px, 0) scale(${isLoaded ? 1.04 : 1.1})`,
          }}
          className="h-full w-full object-cover object-center transition-transform duration-[1400ms] ease-[cubic-bezier(0.16,1,0.3,1)] will-change-transform"
        />
        {/* Measured Dark Cinematic Scrim for High-Contrast Editorial Readability */}
        <div className="absolute inset-0 bg-gradient-to-b from-[#10291F]/58 via-[#10291F]/38 to-[#10291F]/76" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#10291F]/62 via-[#10291F]/22 to-transparent" />
      </div>

      {/* Editorial Left-Balanced Hero Composition */}
      <div className="relative z-10 mx-auto w-full max-w-[1440px] px-6 py-24 sm:px-8 lg:px-12 xl:px-16">
        <div
          className={`max-w-[740px] transition-[opacity,transform] duration-1000 ease-[cubic-bezier(0.16,1,0.3,1)] ${
            isLoaded ? 'translate-y-0 opacity-100' : 'translate-y-4 opacity-0'
          }`}
        >
          <p className="text-[11px] font-medium uppercase tracking-[0.3em] text-[#DFC57B]">
            Welcome to Sambodhi Retreat
          </p>

          <h1 className="mt-5 font-serif text-[clamp(2.5rem,5.2vw,4.5rem)] font-normal leading-[1.09] tracking-[-0.01em] text-[#FFFFFF] [text-wrap:balance]">
            Escape the Ordinary.
            <br />
            Embrace the Extraordinary.
          </h1>

          <div className="my-7 h-px w-16 bg-[#A88A36]" aria-hidden="true" />

          <p className="max-w-[560px] font-[family-name:var(--font-body)] text-[15.5px] sm:text-[17px] font-light leading-[1.72] text-[#F8F6EF]/90">
            Discover a peaceful destination where nature, comfort and unforgettable experiences come together.
          </p>

          <div className="mt-10 flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={() => scrollToSection('accommodation-showcase')}
              className="group relative inline-flex min-h-[50px] items-center gap-3 overflow-hidden border border-[#A88A36] bg-[#A88A36] px-7 py-3.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#10291F] whitespace-nowrap transition-colors duration-300 hover:border-[#F8F6EF] hover:text-[#FFFFFF] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#F8F6EF]"
            >
              <span
                aria-hidden="true"
                className="absolute inset-0 -translate-x-full bg-[#173D32] transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-x-0"
              />
              <span className="relative z-10">EXPLORE ACCOMMODATION</span>
              <ArrowRight
                className="relative z-10 h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1"
                strokeWidth={1.85}
                aria-hidden="true"
              />
            </button>

            <a
              href="/about"
              onClick={(e) => {
                e.preventDefault();
                scrollToSection('discover-sambodhi');
              }}
              onDoubleClick={() => onNavigate('/about')}
              className="inline-flex min-h-[50px] items-center gap-2.5 border border-[#F8F6EF]/45 bg-[#10291F]/25 px-7 py-3.5 text-[11px] font-medium uppercase tracking-[0.18em] text-[#FFFFFF] whitespace-nowrap backdrop-blur-[2px] transition-colors duration-250 hover:border-[#A88A36] hover:bg-[#10291F]/55 hover:text-[#DFC57B] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#A88A36]"
            >
              <span>DISCOVER THE RETREAT</span>
            </a>
          </div>
        </div>
      </div>

      {/* Bottom Quiet Editorial Scroll Indicator */}
      <button
        type="button"
        onClick={() => scrollToSection('booking-search-bar')}
        aria-label="Scroll down to reservation search"
        className="group absolute bottom-7 left-1/2 z-10 flex -translate-x-1/2 flex-col items-center gap-2 text-[#F8F6EF]/75 transition-colors duration-200 hover:text-[#DFC57B] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#A88A36]"
      >
        <span className="text-[9.5px] font-medium uppercase tracking-[0.26em]">
          Scroll
        </span>
        <span className="block h-7 w-px bg-gradient-to-b from-[#A88A36] to-transparent" aria-hidden="true" />
        <ChevronDown
          className="h-3.5 w-3.5 -mt-1.5 text-[#DFC57B] transition-transform duration-300 group-hover:translate-y-1"
          strokeWidth={1.6}
          aria-hidden="true"
        />
      </button>

      {/* Discreet Illustrative Photography Attribution Notice */}
      {isIllustrative ? (
        <span className="pointer-events-none absolute bottom-4 right-5 z-10 hidden text-[10px] tracking-[0.06em] text-[#F8F6EF]/48 sm:inline">
          Illustrative sanctuary mood · Awaiting property photography
        </span>
      ) : null}
    </section>
  );
};
