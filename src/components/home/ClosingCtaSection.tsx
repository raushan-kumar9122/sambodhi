import React from 'react';
import { ArrowRight } from 'lucide-react';
import { useCms } from '../../context/CmsContext';
import { resolveSiteMediaSlot } from '../../data/cmsDefaults';
import { Reveal } from './Reveal';

interface ClosingCtaSectionProps {
  onNavigate: (href: string) => void;
}

export const ClosingCtaSection: React.FC<ClosingCtaSectionProps> = ({
  onNavigate,
}) => {
  const { siteMedia } = useCms();
  const closingMedia = resolveSiteMediaSlot(siteMedia, 'homeClosingCta');

  return (
    <section
      aria-labelledby="closing-cta-heading"
      className="relative overflow-hidden bg-[#10291F] py-24 text-[#FFFFFF] md:py-32 lg:py-36"
    >
      {/* Background Resort Atmosphere */}
      <div aria-hidden="true" className="absolute inset-0">
        <img
          src={closingMedia.src}
          alt={closingMedia.alt}
          referrerPolicy="no-referrer"
          loading="lazy"
          className="h-full w-full object-cover object-center"
        />
        <div className="absolute inset-0 bg-[#10291F]/74" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#10291F] via-transparent to-[#10291F]/65" />
      </div>

      <Reveal className="relative z-10 mx-auto max-w-3xl px-6 text-center sm:px-8">
        <p className="text-[11px] font-semibold uppercase tracking-[0.3em] text-[#DFC57B]">
          Begin Your Stay
        </p>

        <h2
          id="closing-cta-heading"
          className="mt-4 font-serif text-[clamp(2.25rem,4.4vw,3.85rem)] font-normal leading-[1.12] text-[#FFFFFF] [text-wrap:balance]"
        >
          Your Perfect Getaway Awaits.
        </h2>

        <div className="mx-auto my-7 h-px w-14 bg-[#A88A36]" aria-hidden="true" />

        <p className="mx-auto max-w-xl font-[family-name:var(--font-body)] text-[15.5px] sm:text-[16.5px] font-light leading-[1.78] text-[#F8F6EF]/88">
          Make time for relaxation, discovery and unforgettable moments at Sambodhi Retreat.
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
            href="/contact"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/contact');
            }}
            className="inline-flex min-h-[52px] items-center border border-[#F8F6EF]/45 bg-[#10291F]/30 px-8 py-3.5 text-[11px] font-medium uppercase tracking-[0.2em] text-[#FFFFFF] whitespace-nowrap backdrop-blur-[2px] transition-colors duration-250 hover:border-[#A88A36] hover:bg-[#10291F]/65 hover:text-[#DFC57B] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#A88A36]"
          >
            <span>CONTACT US</span>
          </a>
        </div>
      </Reveal>
    </section>
  );
};
