import React from 'react';
import {
  MapPin,
  MessageCircle,
  Navigation,
  Phone,
} from 'lucide-react';
import { buildWhatsAppUrl, RESORT_CONTACT } from '../../data/homepage';
import { Reveal } from './Reveal';

export const LocationSection: React.FC = () => {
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

  const whatsappHref = buildWhatsAppUrl(
    'Hello Sambodhi Retreat, I would like to enquire about stays and directions to the resort.',
  );

  return (
    <section
      id="location-section"
      aria-labelledby="location-heading"
      className="bg-[#FFFFFF] py-20 md:py-28 lg:py-32"
    >
      <div className="mx-auto max-w-[1440px] px-6 sm:px-8 lg:px-12">
        <div className="grid grid-cols-1 items-stretch gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Left: Address & Direct Contact Actions */}
          <Reveal className="flex flex-col justify-between border border-[#173D32]/12 bg-[#F8F6EF] p-8 sm:p-10 lg:col-span-5 lg:p-12">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.26em] text-[#A88A36]">
                Location & Arrival
              </p>

              <h2
                id="location-heading"
                className="mt-3.5 font-serif text-[clamp(1.95rem,3.1vw,2.85rem)] font-normal leading-[1.18] text-[#10291F] [text-wrap:balance]"
              >
                Your Escape, Just a Journey Away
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
                      {RESORT_CONTACT.brandName}
                    </p>
                    <p className="mt-1 font-[family-name:var(--font-body)] text-[14.5px] leading-[1.7] text-[#292B28]/78">
                      {RESORT_CONTACT.fullAddress}.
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
                      Direct Reservations & Concierge
                    </p>
                    <a
                      href={RESORT_CONTACT.phoneHref}
                      className="mt-0.5 inline-block font-[family-name:var(--font-body)] text-[15.5px] font-medium tabular-nums text-[#10291F] transition-colors duration-200 hover:text-[#A88A36]"
                    >
                      {RESORT_CONTACT.phoneDisplay}
                    </a>
                  </div>
                </div>
              </div>
            </div>

            {/* Action Buttons */}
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
                  href={RESORT_CONTACT.phoneHref}
                  className="inline-flex min-h-[46px] items-center justify-center gap-2 border border-[#173D32]/25 bg-[#FFFFFF] px-4 py-2.5 text-[10.5px] font-semibold uppercase tracking-[0.16em] text-[#173D32] whitespace-nowrap transition-colors duration-200 hover:border-[#173D32] hover:bg-[#173D32] hover:text-[#FFFFFF] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A88A36]"
                >
                  <Phone className="h-3.5 w-3.5 text-[#A88A36]" strokeWidth={1.75} aria-hidden="true" />
                  <span>CALL NOW</span>
                </a>

                <a
                  href={whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[46px] items-center justify-center gap-2 border border-[#173D32]/25 bg-[#FFFFFF] px-4 py-2.5 text-[10.5px] font-semibold uppercase tracking-[0.16em] text-[#173D32] whitespace-nowrap transition-colors duration-200 hover:border-[#173D32] hover:bg-[#173D32] hover:text-[#FFFFFF] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A88A36]"
                >
                  <MessageCircle
                    className="h-3.5 w-3.5 text-[#A88A36]"
                    strokeWidth={1.75}
                    aria-hidden="true"
                  />
                  <span>WHATSAPP ENQUIRY</span>
                </a>
              </div>
            </div>
          </Reveal>

          {/* Right: Verified Embedded Google Map (Maps Embed API place mode) */}
          <Reveal delayMs={100} className="lg:col-span-7">
            <div className="h-[420px] w-full overflow-hidden border border-[#173D32]/15 bg-[#F8F6EF] lg:h-full lg:min-h-[480px]">
              {embedUrl ? (
                <iframe
                  title="Sambodhi Retreat — Google Maps Location"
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
                    <span>OPEN IN GOOGLE MAPS</span>
                  </a>
                </div>
              )}
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
};
