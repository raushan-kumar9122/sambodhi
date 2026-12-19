import React, { useEffect, useState } from 'react';
import { ArrowDown } from 'lucide-react';
import { useCms } from '../../context/CmsContext';
import { resolveSiteMediaSlot } from '../../data/cmsDefaults';

interface ResortOverviewHeroProps {
  onNavigate: (href: string) => void;
}

export const ResortOverviewHero: React.FC<ResortOverviewHeroProps> = ({
  onNavigate,
}) => {
  const { siteMedia, getPageBySlug } = useCms();
  const [parallaxOffset, setParallaxOffset] = useState(0);
  const [isLoaded, setIsLoaded] = useState(false);

  const overviewPage = getPageBySlug('/about/resort-overview');
  const heroMedia = resolveSiteMediaSlot(siteMedia, 'overviewHero', overviewPage?.heroImage);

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
        const y = Math.min(window.scrollY, 640);
        setParallaxOffset(Math.round(y * 0.16));
      });
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener('scroll', onScroll);
      if (rafId !== null) window.cancelAnimationFrame(rafId);
    };
  }, []);

  const scrollToArrival = () => {
    const target = document.getElementById('arrival-experience');
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <section
      aria-label="Sambodhi Retreat Resort Overview"
      className="relative flex min-h-[540px] h-[76vh] md:h-[80vh] lg:h-[82vh] max-h-[850px] w-full items-center overflow-hidden bg-[#10291F]"
    >
      {/* Background Resort Landscape with Gentle Parallax */}
      <div aria-hidden="true" className="absolute inset-0 overflow-hidden">
        <img
          src={heroMedia.src}
          alt={heroMedia.alt}
          referrerPolicy="no-referrer"
          fetchPriority="high"
          style={{
            transform: `translate3d(0, ${parallaxOffset}px, 0) scale(${isLoaded ? 1.04 : 1.09})`,
          }}
          className="h-full w-full object-cover object-center transition-transform duration-[1400ms] ease-[cubic-bezier(0.16,1,0.3,1)] will-change-transform"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#10291F]/64 via-[#10291F]/44 to-[#10291F]/80" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#10291F]/62 via-[#10291F]/26 to-transparent" />
      </div>

      {/* Editorial Content */}
      <div className="relative z-10 mx-auto w-full max-w-[1440px] px-6 py-20 sm:px-8 lg:px-12 xl:px-16">
        {/* Breadcrumb */}
        <nav
          aria-label="Breadcrumb"
          className={`mb-8 transition-opacity duration-700 ${
            isLoaded ? 'opacity-100' : 'opacity-0'
          }`}
        >
          <ol className="flex flex-wrap items-center gap-2.5 text-[10.5px] font-medium uppercase tracking-[0.2em] text-[#F8F6EF]/75">
            <li>
              <a
                href="/"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('/');
                }}
                className="transition-colors duration-200 hover:text-[#DFC57B] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#A88A36]"
              >
                HOME
              </a>
            </li>
            <li aria-hidden="true" className="text-[#A88A36]">
              /
            </li>
            <li>
              <a
                href="/about"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('/about');
                }}
                className="transition-colors duration-200 hover:text-[#DFC57B] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#A88A36]"
              >
                ABOUT
              </a>
            </li>
            <li aria-hidden="true" className="text-[#A88A36]">
              /
            </li>
            <li aria-current="page" className="text-[#DFC57B]">
              RESORT OVERVIEW
            </li>
          </ol>
        </nav>

        <div
          className={`max-w-[740px] transition-[opacity,transform] duration-1000 ease-[cubic-bezier(0.16,1,0.3,1)] ${
            isLoaded ? 'translate-y-0 opacity-100' : 'translate-y-4 opacity-0'
          }`}
        >
          <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-[#DFC57B]">
            The Sambodhi Experience
          </p>

          <h1 className="mt-4 font-serif text-[clamp(2.4rem,4.9vw,4.3rem)] font-normal leading-[1.1] tracking-[-0.01em] text-[#FFFFFF] [text-wrap:balance]">
            Discover a World of
            <br />
            Comfort &amp; Serenity
          </h1>

          <div className="my-7 h-px w-16 bg-[#A88A36]" aria-hidden="true" />

          <p className="max-w-[590px] font-[family-name:var(--font-body)] text-[15.5px] sm:text-[17px] font-light leading-[1.76] text-[#F8F6EF]/90">
            Explore the spaces, surroundings and thoughtful experiences that make Sambodhi Retreat a destination to remember.
          </p>

          <div className="mt-10">
            <button
              type="button"
              onClick={scrollToArrival}
              className="group relative inline-flex min-h-[50px] items-center gap-3 overflow-hidden border border-[#A88A36] bg-[#A88A36] px-7 py-3.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#10291F] whitespace-nowrap transition-colors duration-300 hover:border-[#F8F6EF] hover:text-[#FFFFFF] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#F8F6EF]"
            >
              <span
                aria-hidden="true"
                className="absolute inset-0 -translate-x-full bg-[#173D32] transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-x-0"
              />
              <span className="relative z-10">EXPLORE THE GROUNDS</span>
              <ArrowDown
                className="relative z-10 h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-y-0.5"
                strokeWidth={1.85}
                aria-hidden="true"
              />
            </button>
          </div>
        </div>
      </div>

      {heroMedia.isIllustrative ? (
        <span className="pointer-events-none absolute bottom-4 right-5 z-10 hidden text-[10px] tracking-[0.06em] text-[#F8F6EF]/48 sm:inline">
          Illustrative sanctuary mood · Awaiting property photography
        </span>
      ) : null}
    </section>
  );
};
