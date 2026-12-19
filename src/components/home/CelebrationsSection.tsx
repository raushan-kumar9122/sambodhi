import React from 'react';
import { ArrowRight } from 'lucide-react';
import { useCms } from '../../context/CmsContext';
import { CELEBRATION_CATEGORIES } from '../../data/homepage';
import { isSafePublicUrl } from '../../lib/firebase';
import { Reveal } from './Reveal';

interface CelebrationsSectionProps {
  onNavigate: (href: string) => void;
}

export const CelebrationsSection: React.FC<CelebrationsSectionProps> = ({
  onNavigate,
}) => {
  const { celebrations } = useCms();

  const displayEvents =
    celebrations.length > 0
      ? celebrations.slice(0, 4).map((venue, idx) => {
          const fallback =
            CELEBRATION_CATEGORIES.find(
              (c) =>
                c.id === venue.slug ||
                c.title.toLowerCase() === venue.name.toLowerCase(),
            ) ?? CELEBRATION_CATEGORIES[idx % CELEBRATION_CATEGORIES.length];
          const src =
            venue.featuredImage && isSafePublicUrl(venue.featuredImage)
              ? venue.featuredImage
              : fallback.media.src;
          return {
            id: venue.id,
            title: venue.name,
            description: venue.tagline || venue.description || fallback.description,
            href: `/events#${venue.slug || fallback.id}`,
            media: {
              src,
              alt: `${venue.name} — Sambodhi Retreat`,
            },
          };
        })
      : CELEBRATION_CATEGORIES;

  return (
    <section
      id="celebrations-showcase"
      aria-labelledby="celebrations-heading"
      className="bg-[#FFFFFF] py-20 md:py-28 lg:py-32"
    >
      <div className="mx-auto max-w-[1440px] px-6 sm:px-8 lg:px-12">
        <Reveal className="mx-auto max-w-2xl text-center">
          <p className="text-[11px] font-semibold uppercase tracking-[0.26em] text-[#A88A36]">
            Celebrations & Events
          </p>
          <h2
            id="celebrations-heading"
            className="mt-3.5 font-serif text-[clamp(2rem,3.4vw,3.15rem)] font-normal leading-[1.16] text-[#10291F] [text-wrap:balance]"
          >
            Make Every Celebration Memorable
          </h2>
          <div className="mx-auto my-6 h-px w-12 bg-[#A88A36]/70" aria-hidden="true" />
          <p className="font-[family-name:var(--font-body)] text-[15.5px] font-normal leading-[1.72] text-[#292B28]/72">
            Beautiful spaces for special occasions and unforgettable gatherings.
          </p>
        </Reveal>

        {/* Four Image-Led Event Cards */}
        <div className="mt-14 grid grid-cols-1 gap-7 sm:grid-cols-2 lg:grid-cols-4">
          {displayEvents.map((eventItem, idx) => (
            <Reveal key={eventItem.id} delayMs={idx * 70}>
              <a
                href={eventItem.href}
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate(eventItem.href);
                }}
                className="group flex h-full flex-col border border-[#173D32]/12 bg-[#FFFFFF] transition-colors duration-300 hover:border-[#A88A36]/60 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#A88A36]"
              >
                <div className="aspect-[4/3] w-full overflow-hidden bg-[#173D32]/8">
                  <img
                    src={eventItem.media.src}
                    alt={eventItem.media.alt}
                    referrerPolicy="no-referrer"
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.05]"
                  />
                </div>

                <div className="flex flex-1 flex-col justify-between p-6">
                  <div>
                    <span className="tabular-nums text-[10px] font-semibold uppercase tracking-[0.2em] text-[#A88A36]">
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                    <h3 className="mt-2 font-serif text-[22px] font-normal text-[#10291F] transition-colors duration-200 group-hover:text-[#173D32]">
                      {eventItem.title}
                    </h3>
                    <p className="mt-2.5 font-[family-name:var(--font-body)] text-[13.5px] leading-[1.68] text-[#292B28]/72">
                      {eventItem.description}
                    </p>
                  </div>

                  <div className="mt-6 inline-flex items-center gap-2 border-t border-[#173D32]/10 pt-4 text-[10.5px] font-semibold uppercase tracking-[0.16em] text-[#173D32] transition-colors duration-200 group-hover:text-[#A88A36]">
                    <span>INQUIRE</span>
                    <ArrowRight
                      className="h-3.5 w-3.5 text-[#A88A36] transition-transform duration-200 group-hover:translate-x-1"
                      strokeWidth={1.75}
                      aria-hidden="true"
                    />
                  </div>
                </div>
              </a>
            </Reveal>
          ))}
        </div>

        {/* Centered Section CTA */}
        <Reveal delayMs={120} className="mt-14 text-center">
          <a
            href="/events"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/events');
            }}
            className="group relative inline-flex min-h-[50px] items-center gap-3 overflow-hidden border border-[#A88A36] bg-[#A88A36] px-8 py-3.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#10291F] whitespace-nowrap transition-colors duration-300 hover:border-[#173D32] hover:text-[#FFFFFF] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#173D32]"
          >
            <span
              aria-hidden="true"
              className="absolute inset-0 -translate-x-full bg-[#173D32] transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-x-0"
            />
            <span className="relative z-10">PLAN YOUR EVENT</span>
            <ArrowRight
              className="relative z-10 h-3.5 w-3.5 transition-transform duration-250 group-hover:translate-x-1"
              strokeWidth={1.85}
              aria-hidden="true"
            />
          </a>
        </Reveal>
      </div>
    </section>
  );
};
