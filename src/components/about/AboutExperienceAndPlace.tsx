import React from 'react';
import { ArrowRight, MapPin, Navigation, Phone } from 'lucide-react';
import { ABOUT_EXPERIENCE_HIGHLIGHTS } from '../../data/about';
import { useCms } from '../../context/CmsContext';
import { resolveSiteMediaSlot } from '../../data/cmsDefaults';
import { RESORT_CONTACT } from '../../data/homepage';
import { Reveal } from '../home/Reveal';

interface AboutExperienceAndPlaceProps {
  onNavigate: (href: string) => void;
}

export const AboutExperienceAndPlace: React.FC<AboutExperienceAndPlaceProps> = ({
  onNavigate,
}) => {
  const { siteMedia, global } = useCms();
  const exteriorMedia = resolveSiteMediaSlot(siteMedia, 'aboutArchitectureHero');
  const closingMedia = resolveSiteMediaSlot(siteMedia, 'aboutClosing');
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
      {/* SECTION 7 — THE SAMBODHI EXPERIENCE (#resort-overview) */}
      <section
        id="resort-overview"
        aria-labelledby="sambodhi-experience-heading"
        className="scroll-mt-24 bg-[#FFFFFF] py-20 md:py-28 lg:py-32"
      >
        <div className="mx-auto max-w-[1440px] px-6 sm:px-8 lg:px-12">
          <Reveal className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div className="max-w-2xl">
              <p className="text-[11px] font-semibold uppercase tracking-[0.26em] text-[#A88A36]">
                Experience the Difference
              </p>
              <h2
                id="sambodhi-experience-heading"
                className="mt-3.5 font-serif text-[clamp(2rem,3.4vw,3.15rem)] font-normal leading-[1.16] text-[#10291F] [text-wrap:balance]"
              >
                Discover Everything That Makes a Stay Special.
              </h2>
            </div>

            <a
              href="/experiences"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/experiences');
              }}
              className="group inline-flex items-center gap-2.5 self-start text-[11px] font-semibold uppercase tracking-[0.18em] text-[#173D32] whitespace-nowrap transition-colors duration-200 hover:text-[#A88A36] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#A88A36] md:self-end"
            >
              <span>EXPLORE ALL EXPERIENCES</span>
              <ArrowRight
                className="h-3.5 w-3.5 text-[#A88A36] transition-transform duration-200 group-hover:translate-x-1"
                strokeWidth={1.75}
                aria-hidden="true"
              />
            </a>
          </Reveal>

          {/* Asymmetric Image Composition Grid */}
          <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-12 lg:gap-7">
            {ABOUT_EXPERIENCE_HIGHLIGHTS.map((item, idx) => {
              const isTopRow = idx < 2;

              return (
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
                    className={`group relative flex w-full flex-col justify-end overflow-hidden border border-[#173D32]/12 bg-[#10291F] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#A88A36] ${
                      isTopRow
                        ? 'min-h-[360px] lg:min-h-[430px]'
                        : 'min-h-[320px] lg:min-h-[360px]'
                    }`}
                  >
                    <img
                      src={item.media.src}
                      alt={item.media.alt}
                      referrerPolicy="no-referrer"
                      loading="lazy"
                      className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.05]"
                    />
                    <div
                      className="absolute inset-0 bg-gradient-to-t from-[#10291F]/90 via-[#10291F]/42 to-[#10291F]/10 transition-opacity duration-300 group-hover:from-[#10291F]/94"
                      aria-hidden="true"
                    />

                    <div className="relative z-10 p-7 lg:p-8">
                      <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-[#DFC57B]">
                        {item.eyebrow}
                      </p>
                      <h3 className="mt-2 font-serif text-[25px] lg:text-[27px] font-normal leading-[1.2] text-[#FFFFFF]">
                        {item.title}
                      </h3>
                      <p className="mt-2.5 max-w-[440px] font-[family-name:var(--font-body)] text-[13.5px] font-light leading-[1.66] text-[#F8F6EF]/84">
                        {item.description}
                      </p>
                      <div className="mt-5 inline-flex items-center gap-2 text-[10.5px] font-semibold uppercase tracking-[0.18em] text-[#DFC57B] transition-colors duration-200 group-hover:text-[#FFFFFF]">
                        <span>EXPLORE MORE</span>
                        <ArrowRight
                          className="h-3.5 w-3.5 transition-transform duration-250 group-hover:translate-x-1.5"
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

      {/* SECTION 8 — OUR PLACE – THE DESTINATION */}
      <section
        aria-labelledby="our-place-heading"
        className="border-t border-[#173D32]/10 bg-[#F8F6EF] py-20 md:py-28 lg:py-32"
      >
        <div className="mx-auto max-w-[1440px] px-6 sm:px-8 lg:px-12">
          <Reveal className="max-w-2xl">
            <p className="text-[11px] font-semibold uppercase tracking-[0.26em] text-[#A88A36]">
              Our Place · The Destination
            </p>
            <h2
              id="our-place-heading"
              className="mt-3.5 font-serif text-[clamp(2rem,3.3vw,3.05rem)] font-normal leading-[1.16] text-[#10291F] [text-wrap:balance]"
            >
              A Welcoming Retreat in Gobindpur, Dhanbad.
            </h2>
            <div className="my-6 h-px w-14 bg-[#A88A36]" aria-hidden="true" />
            <p className="font-[family-name:var(--font-body)] text-[15px] font-normal leading-[1.8] text-[#292B28]/78">
              Conveniently situated along Uttrayan NH-2 in Jealgora, Gobindpur, Sambodhi Retreat offers effortless access from Dhanbad and neighbouring regions while cocooning guests within calm, green surroundings.
            </p>
          </Reveal>

          <div className="mt-12 grid grid-cols-1 items-stretch gap-8 lg:grid-cols-12">
            {/* Left: Exterior Photograph + Address & Actions */}
            <Reveal className="flex flex-col border border-[#173D32]/12 bg-[#FFFFFF] lg:col-span-5">
              <div className="aspect-[16/10] w-full overflow-hidden bg-[#173D32]/8">
                <img
                  src={exteriorMedia.src}
                  alt={exteriorMedia.alt}
                  referrerPolicy="no-referrer"
                  loading="lazy"
                  className="h-full w-full object-cover"
                />
              </div>

              <div className="flex flex-1 flex-col justify-between p-7 sm:p-9">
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
                      <p className="mt-1 font-[family-name:var(--font-body)] text-[14px] leading-[1.7] text-[#292B28]/78">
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
                    <a
                      href={global.phoneHref || RESORT_CONTACT.phoneHref}
                      className="font-[family-name:var(--font-body)] text-[15px] font-medium tabular-nums text-[#10291F] transition-colors duration-200 hover:text-[#A88A36]"
                    >
                      {global.phoneDisplay || RESORT_CONTACT.phoneDisplay}
                    </a>
                  </div>
                </div>

                <div className="mt-8 grid grid-cols-1 gap-3 border-t border-[#173D32]/10 pt-6 sm:grid-cols-2">
                  <a
                    href={RESORT_CONTACT.directionsHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group relative inline-flex min-h-[46px] items-center justify-center gap-2 overflow-hidden border border-[#A88A36] bg-[#A88A36] px-4 py-2.5 text-[10.5px] font-semibold uppercase tracking-[0.16em] text-[#10291F] whitespace-nowrap transition-colors duration-300 hover:border-[#173D32] hover:text-[#FFFFFF] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#173D32]"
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
                    href="/contact"
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate('/contact');
                    }}
                    className="inline-flex min-h-[46px] items-center justify-center border border-[#173D32]/25 px-4 py-2.5 text-[10.5px] font-semibold uppercase tracking-[0.16em] text-[#173D32] whitespace-nowrap transition-colors duration-200 hover:border-[#173D32] hover:bg-[#173D32] hover:text-[#FFFFFF] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A88A36]"
                  >
                    CONTACT US
                  </a>
                </div>
              </div>
            </Reveal>

            {/* Right: Verified Google Maps Embed API */}
            <Reveal delayMs={100} className="lg:col-span-7">
              <div className="h-[420px] w-full overflow-hidden border border-[#173D32]/15 bg-[#FFFFFF] lg:h-full lg:min-h-[520px]">
                {embedUrl ? (
                  <iframe
                    title="Sambodhi Retreat — Gobindpur, Dhanbad Google Map"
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

      {/* SECTION 9 — CLOSING STORY SECTION */}
      <section
        aria-labelledby="closing-story-heading"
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
          <div className="absolute inset-0 bg-[#10291F]/74" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#10291F] via-transparent to-[#10291F]/62" />
        </div>

        <Reveal className="relative z-10 mx-auto max-w-3xl px-6 text-center sm:px-8">
          <p className="text-[11px] font-semibold uppercase tracking-[0.3em] text-[#DFC57B]">
            Your Sanctuary Awaits
          </p>

          <h2
            id="closing-story-heading"
            className="mt-4 font-serif text-[clamp(2.25rem,4.4vw,3.85rem)] font-normal leading-[1.12] text-[#FFFFFF] [text-wrap:balance]"
          >
            Every Stay Creates a Memory.
          </h2>

          <div className="mx-auto my-7 h-px w-14 bg-[#A88A36]" aria-hidden="true" />

          <p className="mx-auto max-w-xl font-[family-name:var(--font-body)] text-[15.5px] sm:text-[16.5px] font-light leading-[1.78] text-[#F8F6EF]/88">
            Discover Sambodhi Retreat and make room for experiences worth remembering.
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
    </>
  );
};
