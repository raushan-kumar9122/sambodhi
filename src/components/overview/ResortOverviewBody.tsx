import React from 'react';
import {
  ArrowRight,
  BedDouble,
  DoorOpen,
  Droplets,
  MapPin,
  Navigation,
  Phone,
  PhoneCall,
  Trees,
  Utensils,
  Waves,
} from 'lucide-react';
import {
  AmenityShowcaseItem,
  ARRIVAL_HIGHLIGHTS,
  ArrivalHighlight,
  OVERVIEW_AMENITIES,
  PROPERTY_GLANCE_ITEMS,
} from '../../data/resortOverview';
import { useCms } from '../../context/CmsContext';
import { resolveSiteMediaSlot } from '../../data/cmsDefaults';
import { RESORT_CONTACT } from '../../data/homepage';
import { Reveal } from '../home/Reveal';

interface ResortOverviewBodyProps {
  onNavigate: (href: string) => void;
}

const ARRIVAL_ICON_MAP: Record<
  ArrivalHighlight['icon'],
  React.FC<{ className?: string; strokeWidth?: number }>
> = {
  mapPin: MapPin,
  doorOpen: DoorOpen,
  phone: Phone,
};

const AMENITY_ICON_MAP: Record<
  AmenityShowcaseItem['icon'],
  React.FC<{ className?: string; strokeWidth?: number }>
> = {
  bed: BedDouble,
  waves: Waves,
  droplets: Droplets,
  utensils: Utensils,
  trees: Trees,
  concierge: PhoneCall,
};

export const ResortOverviewBody: React.FC<ResortOverviewBodyProps> = ({
  onNavigate,
}) => {
  const { siteMedia, global } = useCms();
  const arrivalMedia = resolveSiteMediaSlot(siteMedia, 'overviewArrival');
  const groundsMainMedia = resolveSiteMediaSlot(siteMedia, 'overviewGroundsMain');
  const groundsArchMedia = resolveSiteMediaSlot(siteMedia, 'overviewGroundsArch');
  const groundsCornerMedia = resolveSiteMediaSlot(siteMedia, 'overviewGroundsCorner');

  return (
    <>
      {/* SECTION 3 — THE ARRIVAL EXPERIENCE */}
      <section
        id="arrival-experience"
        aria-labelledby="arrival-heading"
        className="scroll-mt-24 bg-[#FFFFFF] py-20 md:py-28 lg:py-32"
      >
        <div className="mx-auto max-w-[1440px] px-6 sm:px-8 lg:px-12">
          <div className="grid grid-cols-1 items-stretch gap-12 lg:grid-cols-12 lg:gap-16">
            {/* LEFT: Resort Entrance / Arrival Photograph */}
            <Reveal className="lg:col-span-6">
              <div className="group relative h-full min-h-[380px] overflow-hidden border border-[#173D32]/12 bg-[#F8F6EF] lg:min-h-[580px]">
                <img
                  src={arrivalMedia.src}
                  alt={arrivalMedia.alt}
                  referrerPolicy="no-referrer"
                  loading="lazy"
                  className="h-full w-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.03]"
                />
              </div>
            </Reveal>

            {/* RIGHT: Arrival Narrative, Highlights & Directions */}
            <Reveal
              delayMs={110}
              className="flex flex-col justify-center lg:col-span-6 lg:pl-4"
            >
              <p className="text-[11px] font-semibold uppercase tracking-[0.26em] text-[#A88A36]">
                Your Arrival
              </p>

              <h2
                id="arrival-heading"
                className="mt-4 font-serif text-[clamp(2rem,3.4vw,3.15rem)] font-normal leading-[1.16] text-[#10291F] [text-wrap:balance]"
              >
                Every Journey Begins with a Welcome
              </h2>

              <div className="my-7 h-px w-14 bg-[#A88A36]" aria-hidden="true" />

              <p className="max-w-[540px] font-[family-name:var(--font-body)] text-[15.5px] font-normal leading-[1.82] text-[#292B28]/80">
                From the moment you arrive, discover a welcoming atmosphere designed to make your visit comfortable and memorable.
              </p>

              {/* Three Information Highlights */}
              <div className="mt-8 divide-y divide-[#173D32]/10 border-y border-[#173D32]/10">
                {ARRIVAL_HIGHLIGHTS.map((item) => {
                  const Icon = ARRIVAL_ICON_MAP[item.icon];
                  return (
                    <div key={item.id} className="flex items-start gap-4 py-5">
                      <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center border border-[#A88A36]/40 bg-[#F8F6EF]">
                        <Icon className="h-4 w-4 text-[#A88A36]" strokeWidth={1.6} />
                      </div>
                      <div>
                        <h3 className="font-serif text-[19px] font-normal text-[#10291F]">
                          {item.label}
                        </h3>
                        <p className="mt-1 font-[family-name:var(--font-body)] text-[13.5px] leading-[1.68] text-[#292B28]/74">
                          {item.description}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Verified Resort Address & Directions CTA */}
              <div className="mt-8 flex flex-wrap items-center gap-4">
                <a
                  href={RESORT_CONTACT.directionsHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group relative inline-flex min-h-[48px] items-center gap-2.5 overflow-hidden border border-[#A88A36] bg-[#A88A36] px-7 py-3 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#10291F] whitespace-nowrap transition-colors duration-300 hover:border-[#173D32] hover:text-[#FFFFFF] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#173D32]"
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

                <a
                  href={global.phoneHref || RESORT_CONTACT.phoneHref}
                  className="inline-flex min-h-[48px] items-center gap-2 border border-[#173D32]/25 px-6 py-3 text-[11px] font-semibold uppercase tracking-[0.15em] text-[#173D32] tabular-nums whitespace-nowrap transition-colors duration-200 hover:border-[#173D32] hover:bg-[#173D32] hover:text-[#FFFFFF] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#A88A36]"
                >
                  <Phone className="h-3.5 w-3.5 text-[#A88A36]" strokeWidth={1.75} aria-hidden="true" />
                  <span>{global.phoneDisplay || RESORT_CONTACT.phoneDisplay}</span>
                </a>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* SECTION 4 — EXPLORE OUR GROUNDS */}
      <section
        aria-labelledby="grounds-heading"
        className="border-y border-[#173D32]/10 bg-[#F8F6EF] py-20 md:py-28 lg:py-32"
      >
        <div className="mx-auto max-w-[1440px] px-6 sm:px-8 lg:px-12">
          <Reveal className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div className="max-w-2xl">
              <p className="text-[11px] font-semibold uppercase tracking-[0.26em] text-[#A88A36]">
                The Surroundings
              </p>
              <h2
                id="grounds-heading"
                className="mt-3.5 font-serif text-[clamp(2rem,3.4vw,3.15rem)] font-normal leading-[1.16] text-[#10291F] [text-wrap:balance]"
              >
                Spaces to Explore. Moments to Remember.
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[11.5px] tracking-[0.06em] text-[#173D32]/72">
              <span>Resort Landscapes</span>
              <span aria-hidden="true" className="text-[#A88A36]">·</span>
              <span>Garden Areas</span>
              <span aria-hidden="true" className="text-[#A88A36]">·</span>
              <span>Outdoor Spaces</span>
              <span aria-hidden="true" className="text-[#A88A36]">·</span>
              <span>Pathways</span>
            </div>
          </Reveal>

          {/* Large Asymmetric Composition: 1 Dominant Landscape + 2 Supporting Frames */}
          <div className="mt-12 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-10">
            <Reveal className="lg:col-span-7">
              <figure className="group flex h-full flex-col">
                <div className="aspect-[16/10] w-full flex-1 overflow-hidden border border-[#173D32]/12 bg-[#10291F] lg:min-h-[540px]">
                  <img
                    src={groundsMainMedia.src}
                    alt={groundsMainMedia.alt}
                    referrerPolicy="no-referrer"
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.03]"
                  />
                </div>
                <figcaption className="mt-3.5 flex items-baseline justify-between gap-4 border-b border-[#173D32]/10 pb-4">
                  <div>
                    <p className="font-serif text-[20px] font-normal text-[#10291F]">
                      Resort Landscapes &amp; Pathways
                    </p>
                    <p className="mt-1 font-[family-name:var(--font-body)] text-[13px] text-[#292B28]/68">
                      Calm open grounds and shaded walkways connecting the sanctuary&apos;s tranquil outdoor areas.
                    </p>
                  </div>
                  <span className="shrink-0 tabular-nums text-[10.5px] font-semibold tracking-[0.18em] text-[#A88A36]">
                    01
                  </span>
                </figcaption>
              </figure>
            </Reveal>

            <div className="flex flex-col gap-8 lg:col-span-5">
              <Reveal delayMs={90}>
                <figure className="group">
                  <div className="aspect-[16/10] w-full overflow-hidden border border-[#173D32]/12 bg-[#10291F]">
                    <img
                      src={groundsArchMedia.src}
                      alt={groundsArchMedia.alt}
                      referrerPolicy="no-referrer"
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.04]"
                    />
                  </div>
                  <figcaption className="mt-3 flex items-baseline justify-between gap-4 border-b border-[#173D32]/10 pb-3.5">
                    <div>
                      <p className="font-serif text-[19px] font-normal text-[#10291F]">
                        Architectural Views &amp; Outdoor Spaces
                      </p>
                      <p className="mt-0.5 font-[family-name:var(--font-body)] text-[13px] text-[#292B28]/68">
                        Composed structures opening naturally onto poolside decks and manicured greenery.
                      </p>
                    </div>
                    <span className="shrink-0 tabular-nums text-[10.5px] font-semibold tracking-[0.18em] text-[#A88A36]">
                      02
                    </span>
                  </figcaption>
                </figure>
              </Reveal>

              <Reveal delayMs={160}>
                <figure className="group">
                  <div className="aspect-[16/10] w-full overflow-hidden border border-[#173D32]/12 bg-[#10291F]">
                    <img
                      src={groundsCornerMedia.src}
                      alt={groundsCornerMedia.alt}
                      referrerPolicy="no-referrer"
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.04]"
                    />
                  </div>
                  <figcaption className="mt-3 flex items-baseline justify-between gap-4 border-b border-[#173D32]/10 pb-3.5">
                    <div>
                      <p className="font-serif text-[19px] font-normal text-[#10291F]">
                        Garden Areas &amp; Quiet Corners
                      </p>
                      <p className="mt-0.5 font-[family-name:var(--font-body)] text-[13px] text-[#292B28]/68">
                        Sheltered leafy pockets created for slow afternoons and peaceful conversation.
                      </p>
                    </div>
                    <span className="shrink-0 tabular-nums text-[10.5px] font-semibold tracking-[0.18em] text-[#A88A36]">
                      03
                    </span>
                  </figcaption>
                </figure>
              </Reveal>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 5 — THOUGHTFUL GUEST AMENITIES */}
      <section
        aria-labelledby="amenities-heading"
        className="bg-[#FFFFFF] py-20 md:py-28 lg:py-32"
      >
        <div className="mx-auto max-w-[1440px] px-6 sm:px-8 lg:px-12">
          <Reveal className="mx-auto max-w-2xl text-center">
            <p className="text-[11px] font-semibold uppercase tracking-[0.26em] text-[#A88A36]">
              Comfort &amp; Convenience
            </p>
            <h2
              id="amenities-heading"
              className="mt-3.5 font-serif text-[clamp(2rem,3.4vw,3.15rem)] font-normal leading-[1.16] text-[#10291F] [text-wrap:balance]"
            >
              Everything That Makes Your Stay Special
            </h2>
            <div className="mx-auto mt-6 h-px w-12 bg-[#A88A36]/75" aria-hidden="true" />
          </Reveal>

          <div className="mt-14 grid grid-cols-1 gap-7 md:grid-cols-2 lg:grid-cols-3 lg:gap-8">
            {OVERVIEW_AMENITIES.map((amenity, idx) => {
              const Icon = AMENITY_ICON_MAP[amenity.icon];
              return (
                <Reveal key={amenity.id} delayMs={idx * 60}>
                  <a
                    href={amenity.href}
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate(amenity.href);
                    }}
                    className="group flex h-full flex-col border border-[#173D32]/12 bg-[#FFFFFF] transition-colors duration-300 hover:border-[#A88A36]/65 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#A88A36]"
                  >
                    <div className="aspect-[16/10] w-full overflow-hidden bg-[#173D32]/8">
                      <img
                        src={amenity.media.src}
                        alt={amenity.media.alt}
                        referrerPolicy="no-referrer"
                        loading="lazy"
                        className="h-full w-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.05]"
                      />
                    </div>

                    <div className="flex flex-1 flex-col justify-between p-7">
                      <div>
                        <div className="flex items-center justify-between">
                          <div className="flex h-10 w-10 items-center justify-center border border-[#A88A36]/40 bg-[#F8F6EF]">
                            <Icon className="h-4.5 w-4.5 text-[#A88A36]" strokeWidth={1.55} />
                          </div>
                          <span className="tabular-nums font-serif text-[13.5px] tracking-[0.14em] text-[#A88A36]">
                            {amenity.number}.
                          </span>
                        </div>

                        <h3 className="mt-5 font-serif text-[23px] font-normal text-[#10291F] transition-colors duration-200 group-hover:text-[#173D32]">
                          {amenity.title}
                        </h3>

                        <p className="mt-2 font-[family-name:var(--font-body)] text-[14px] leading-[1.7] text-[#292B28]/74">
                          {amenity.description}
                        </p>
                      </div>

                      <div className="mt-6 inline-flex items-center gap-2 border-t border-[#173D32]/10 pt-4 text-[10.5px] font-semibold uppercase tracking-[0.17em] text-[#173D32] transition-colors duration-200 group-hover:text-[#A88A36]">
                        <span>EXPLORE</span>
                        <ArrowRight
                          className="h-3.5 w-3.5 text-[#A88A36] transition-transform duration-200 group-hover:translate-x-1"
                          strokeWidth={1.75}
                          aria-hidden="true"
                        />
                      </div>
                    </div>
                  </a>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* SECTION 6 — THE PROPERTY AT A GLANCE */}
      <section
        aria-labelledby="property-glance-heading"
        className="bg-[#10291F] py-20 text-[#F8F6EF] md:py-28 lg:py-32"
      >
        <div className="mx-auto max-w-[1440px] px-6 sm:px-8 lg:px-12">
          <Reveal className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div className="max-w-2xl">
              <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-[#DFC57B]">
                The Property at a Glance
              </p>
              <h2
                id="property-glance-heading"
                className="mt-3.5 font-serif text-[clamp(2rem,3.4vw,3.15rem)] font-normal leading-[1.16] text-[#FFFFFF] [text-wrap:balance]"
              >
                A Closer Look at Sambodhi
              </h2>
            </div>
            <p className="max-w-md font-[family-name:var(--font-body)] text-[14px] font-light leading-[1.72] text-[#F8F6EF]/74">
              From composed architectural wings and dining pavilions to serene water and garden retreats.
            </p>
          </Reveal>

          {/* Photography-Driven Wide + Vertical Editorial Grid */}
          <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-12 lg:gap-7">
            {PROPERTY_GLANCE_ITEMS.map((item, idx) => (
              <Reveal
                key={item.id}
                delayMs={idx * 70}
                className={`${item.spanClass} ${
                  idx === 4 ? 'md:col-span-2 lg:col-span-4' : ''
                }`}
              >
                <a
                  href={item.href}
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate(item.href);
                  }}
                  className="group relative flex h-full min-h-[340px] flex-col justify-end overflow-hidden border border-[#A88A36]/25 bg-[#173D32] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#A88A36]"
                >
                  <div className={`w-full ${item.aspectClass} min-h-[340px]`}>
                    <img
                      src={item.media.src}
                      alt={item.media.alt}
                      referrerPolicy="no-referrer"
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.05]"
                    />
                  </div>
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-gradient-to-t from-[#10291F]/92 via-[#10291F]/35 to-transparent"
                  />
                  <div className="absolute bottom-0 left-0 right-0 p-7">
                    <h3 className="font-serif text-[23px] font-normal text-[#FFFFFF]">
                      {item.title}
                    </h3>
                    <p className="mt-1.5 font-[family-name:var(--font-body)] text-[13px] font-light leading-[1.62] text-[#F8F6EF]/80">
                      {item.caption}
                    </p>
                  </div>
                </a>
              </Reveal>
            ))}
          </div>
        </div>
      </section>
    </>
  );
};
