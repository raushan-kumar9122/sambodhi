import React from 'react';
import { ArrowRight } from 'lucide-react';
import { useCms } from '../../context/CmsContext';
import { ACCOMMODATION_CATEGORIES, RESORT_CONTACT } from '../../data/homepage';
import { isSafePublicUrl } from '../../lib/firebase';
import { Reveal } from './Reveal';

interface AccommodationSectionProps {
  onNavigate: (href: string) => void;
}

export const AccommodationSection: React.FC<AccommodationSectionProps> = ({
  onNavigate,
}) => {
  const { accommodations, global } = useCms();

  const displayRooms =
    accommodations.length > 0
      ? accommodations.slice(0, 5).map((room, idx) => {
          const fallback =
            ACCOMMODATION_CATEGORIES.find(
              (c) => c.id === room.slug || c.name.toLowerCase() === room.name.toLowerCase(),
            ) ?? ACCOMMODATION_CATEGORIES[idx % ACCOMMODATION_CATEGORIES.length];
          const src =
            room.featuredImage && isSafePublicUrl(room.featuredImage)
              ? room.featuredImage
              : fallback.media.src;
          return {
            id: room.id,
            name: room.name,
            eyebrow: room.category || fallback.eyebrow,
            description: room.tagline || room.description || fallback.description,
            verifiedHighlights:
              room.highlights && room.highlights.length > 0
                ? room.highlights.slice(0, 3)
                : fallback.verifiedHighlights,
            detailsHref: `/accommodation#${room.slug || fallback.id}`,
            bookHref: `/book-your-stay?room=${encodeURIComponent(room.name)}`,
            media: {
              src,
              alt: `${room.name} — Sambodhi Retreat`,
            },
          };
        })
      : ACCOMMODATION_CATEGORIES;

  return (
    <section
      id="accommodation-showcase"
      aria-labelledby="accommodation-heading"
      className="border-y border-[#173D32]/10 bg-[#FFFFFF] py-20 md:py-28 lg:py-32"
    >
      <div className="mx-auto max-w-[1440px] px-6 sm:px-8 lg:px-12">
        {/* Section Header */}
        <Reveal className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <p className="text-[11px] font-semibold uppercase tracking-[0.26em] text-[#A88A36]">
              Accommodations
            </p>
            <h2
              id="accommodation-heading"
              className="mt-3.5 font-serif text-[clamp(2rem,3.4vw,3.1rem)] font-normal leading-[1.16] text-[#10291F] [text-wrap:balance]"
            >
              Stay in Comfort. Experience Something Special.
            </h2>
            <p className="mt-4 font-[family-name:var(--font-body)] text-[15.5px] font-normal leading-[1.7] text-[#292B28]/72">
              Explore our distinctive accommodation options.
            </p>
          </div>

          <a
            href="/accommodation"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/accommodation');
            }}
            className="group inline-flex items-center gap-2.5 self-start text-[11px] font-semibold uppercase tracking-[0.18em] text-[#173D32] whitespace-nowrap transition-colors duration-200 hover:text-[#A88A36] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#A88A36] md:self-end"
          >
            <span>VIEW ALL ACCOMMODATIONS</span>
            <ArrowRight
              className="h-3.5 w-3.5 text-[#A88A36] transition-transform duration-200 group-hover:translate-x-1"
              strokeWidth={1.75}
              aria-hidden="true"
            />
          </a>
        </Reveal>

        <div className="mt-12 h-px w-full bg-[#173D32]/10" aria-hidden="true" />

        {/* Three-Column Desktop / Two-Column Tablet / One-Column Mobile Grid */}
        <div className="mt-12 grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3 lg:gap-10">
          {displayRooms.map((room, index) => (
            <Reveal key={room.id} delayMs={index * 60}>
              <article className="group flex h-full flex-col border border-[#173D32]/12 bg-[#FFFFFF] transition-colors duration-300 hover:border-[#A88A36]/60">
                {/* 4:3 Image Frame with Subtle Hover Zoom */}
                <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#173D32]/8">
                  <img
                    src={room.media.src}
                    alt={room.media.alt}
                    referrerPolicy="no-referrer"
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.05]"
                  />
                  <div
                    className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#10291F]/30 via-transparent to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100"
                    aria-hidden="true"
                  />
                </div>

                {/* Editorial Card Content */}
                <div className="flex flex-1 flex-col justify-between p-7">
                  <div>
                    <div className="flex items-center justify-between gap-2 text-[10.5px] font-medium uppercase tracking-[0.2em] text-[#A88A36]">
                      <span>{room.eyebrow}</span>
                      <span className="tabular-nums text-[#173D32]/45">
                        {String(index + 1).padStart(2, '0')}
                      </span>
                    </div>

                    <h3 className="mt-2.5 font-serif text-[25px] font-normal leading-[1.24] text-[#10291F]">
                      {room.name}
                    </h3>

                    <p className="mt-3 font-[family-name:var(--font-body)] text-[14px] font-normal leading-[1.7] text-[#292B28]/74">
                      {room.description}
                    </p>

                    {/* Clean Unboxed Verified Highlights (Zero-Pill Discipline) */}
                    <div className="mt-5 flex flex-wrap items-center gap-x-2 gap-y-1 border-t border-[#173D32]/10 pt-4 text-[11.5px] text-[#173D32]/75">
                      {room.verifiedHighlights.map((highlight, hIdx) => (
                        <React.Fragment key={highlight}>
                          {hIdx > 0 ? (
                            <span aria-hidden="true" className="text-[#A88A36]">
                              ·
                            </span>
                          ) : null}
                          <span>{highlight}</span>
                        </React.Fragment>
                      ))}
                    </div>
                  </div>

                  {/* Dual Action Row */}
                  <div className="mt-7 grid grid-cols-2 gap-3">
                    <a
                      href={room.detailsHref}
                      onClick={(e) => {
                        e.preventDefault();
                        onNavigate(room.detailsHref);
                      }}
                      className="inline-flex min-h-[44px] items-center justify-center border border-[#173D32]/25 px-3 py-2.5 text-[10.5px] font-semibold uppercase tracking-[0.15em] text-[#173D32] whitespace-nowrap transition-colors duration-200 hover:border-[#173D32] hover:bg-[#F8F6EF] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A88A36]"
                    >
                      VIEW DETAILS
                    </a>

                    <a
                      href={room.bookHref}
                      onClick={(e) => {
                        e.preventDefault();
                        onNavigate(room.bookHref);
                      }}
                      className="group/btn inline-flex min-h-[44px] items-center justify-center gap-1.5 border border-[#A88A36] bg-[#A88A36] px-3 py-2.5 text-[10.5px] font-semibold uppercase tracking-[0.15em] text-[#10291F] whitespace-nowrap transition-colors duration-200 hover:border-[#173D32] hover:bg-[#173D32] hover:text-[#FFFFFF] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#173D32]"
                    >
                      <span>BOOK NOW</span>
                      <ArrowRight
                        className="h-3 w-3 transition-transform duration-200 group-hover/btn:translate-x-0.5"
                        strokeWidth={1.9}
                        aria-hidden="true"
                      />
                    </a>
                  </div>
                </div>
              </article>
            </Reveal>
          ))}

          {/* Editorial Concierge Companion Card in 6th Grid Slot on Desktop for Balanced 3x2 Composition */}
          <Reveal delayMs={300}>
            <div className="flex h-full flex-col justify-between border border-[#173D32]/15 bg-[#F8F6EF] p-8">
              <div>
                <p className="text-[10.5px] font-semibold uppercase tracking-[0.24em] text-[#A88A36]">
                  Bespoke Assistance
                </p>
                <h3 className="mt-3 font-serif text-[26px] font-normal leading-[1.25] text-[#10291F] [text-wrap:balance]">
                  Need Guidance Choosing Your Stay?
                </h3>
                <div className="my-5 h-px w-12 bg-[#A88A36]/65" aria-hidden="true" />
                <p className="font-[family-name:var(--font-body)] text-[14px] leading-[1.75] text-[#292B28]/76">
                  Whether planning a quiet weekend, family gathering, or celebratory retreat, our reservations desk will gladly guide you to the right accommodation category.
                </p>
              </div>

              <div className="mt-8 space-y-3 border-t border-[#173D32]/12 pt-6">
                <a
                  href="/book-your-stay"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate('/book-your-stay');
                  }}
                  className="group inline-flex min-h-[46px] w-full items-center justify-between bg-[#173D32] px-5 py-3 text-[11px] font-semibold uppercase tracking-[0.17em] text-[#FFFFFF] transition-colors duration-200 hover:bg-[#10291F] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A88A36]"
                >
                  <span>RESERVE YOUR STAY</span>
                  <ArrowRight
                    className="h-3.5 w-3.5 text-[#DFC57B] transition-transform duration-200 group-hover:translate-x-1"
                    strokeWidth={1.75}
                    aria-hidden="true"
                  />
                </a>
                <a
                  href={global.phoneHref || RESORT_CONTACT.phoneHref}
                  className="inline-flex min-h-[44px] w-full items-center justify-center border border-[#173D32]/20 px-5 py-2.5 text-[11px] font-medium uppercase tracking-[0.14em] text-[#173D32] tabular-nums transition-colors duration-200 hover:border-[#A88A36] hover:text-[#A88A36]"
                >
                  CALL {global.phoneDisplay || RESORT_CONTACT.phoneDisplay}
                </a>
              </div>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
};
