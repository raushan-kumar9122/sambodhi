import React from 'react';
import { ArrowRight } from 'lucide-react';
import { useCms } from '../../context/CmsContext';
import { resolveSiteMediaSlot } from '../../data/cmsDefaults';
import { Reveal } from './Reveal';

interface DiningSectionProps {
  onNavigate: (href: string) => void;
}

export const DiningSection: React.FC<DiningSectionProps> = ({ onNavigate }) => {
  const { siteMedia } = useCms();
  const diningMedia = resolveSiteMediaSlot(siteMedia, 'homeDining');

  return (
    <section
      id="dining-showcase"
      aria-labelledby="dining-heading"
      className="bg-[#10291F] py-20 text-[#F8F6EF] md:py-28 lg:py-32"
    >
      <div className="mx-auto max-w-[1440px] px-6 sm:px-8 lg:px-12">
        <div className="grid grid-cols-1 items-stretch gap-12 lg:grid-cols-12 lg:gap-16">
          {/* Left Cinematic Dining Pavilion Photograph */}
          <Reveal className="lg:col-span-6">
            <div className="group relative h-full min-h-[360px] overflow-hidden border border-[#A88A36]/28 bg-[#173D32] lg:min-h-[560px]">
              <img
                src={diningMedia.src}
                alt={diningMedia.alt}
                referrerPolicy="no-referrer"
                loading="lazy"
                className="h-full w-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.04]"
              />
            </div>
          </Reveal>

          {/* Right Editorial Culinary Narrative */}
          <Reveal
            delayMs={120}
            className="flex flex-col justify-center lg:col-span-6 lg:pl-4"
          >
            <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-[#DFC57B]">
              A Taste of Sambodhi
            </p>

            <h2
              id="dining-heading"
              className="mt-4 font-serif text-[clamp(2rem,3.4vw,3.15rem)] font-normal leading-[1.16] text-[#FFFFFF] [text-wrap:balance]"
            >
              Discover the Joy of Dining
            </h2>

            <div className="my-7 h-px w-14 bg-[#A88A36]" aria-hidden="true" />

            <p className="max-w-[540px] font-[family-name:var(--font-body)] text-[15px] font-light leading-[1.82] text-[#F8F6EF]/84">
              Every gathering around the table at Sambodhi Retreat is crafted to feel warm, unhurried, and memorable—framed by attentive service and calm resort surroundings.
            </p>

            {/* Dining Spaces Breakdown (verified venues only, zero fabricated menu items/prices) */}
            <div className="mt-8 divide-y divide-[#A88A36]/22 border-y border-[#A88A36]/22">
              <div className="py-5">
                <h3 className="font-serif text-[20px] font-normal text-[#FFFFFF]">
                  The Restaurant
                </h3>
                <p className="mt-1.5 font-[family-name:var(--font-body)] text-[13.5px] font-light leading-[1.68] text-[#F8F6EF]/76">
                  An inviting all-day dining space designed for relaxed breakfasts, leisurely family lunches, and lantern-lit evening meals.
                </p>
              </div>

              <div className="py-5">
                <h3 className="font-serif text-[20px] font-normal text-[#FFFFFF]">
                  Bit & Bits Café
                </h3>
                <p className="mt-1.5 font-[family-name:var(--font-body)] text-[13.5px] font-light leading-[1.68] text-[#F8F6EF]/76">
                  A charming café corner for unhurried conversations, warm afternoon pauses, and casual bites between moments by the pool.
                </p>
              </div>

              <div className="py-5">
                <h3 className="font-serif text-[20px] font-normal text-[#FFFFFF]">
                  Dining Atmosphere
                </h3>
                <p className="mt-1.5 font-[family-name:var(--font-body)] text-[13.5px] font-light leading-[1.68] text-[#F8F6EF]/76">
                  Thoughtfully arranged seating and serene garden surroundings turn everyday dining into an integral part of your getaway.
                </p>
              </div>
            </div>

            <div className="mt-9 flex flex-wrap items-center gap-4">
              <a
                href="/dining"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('/dining');
                }}
                className="group inline-flex min-h-[48px] items-center gap-3 border border-[#A88A36] bg-[#A88A36] px-7 py-3 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#10291F] whitespace-nowrap transition-colors duration-250 hover:border-[#DFC57B] hover:bg-[#DFC57B] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#F8F6EF]"
              >
                <span>EXPLORE DINING</span>
                <ArrowRight
                  className="h-3.5 w-3.5 transition-transform duration-250 group-hover:translate-x-1"
                  strokeWidth={1.85}
                  aria-hidden="true"
                />
              </a>

              <a
                href="/dining#bit-and-bits-cafe"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('/dining#bit-and-bits-cafe');
                }}
                className="inline-flex min-h-[48px] items-center gap-2 border border-[#A88A36]/45 px-6 py-3 text-[11px] font-medium uppercase tracking-[0.16em] text-[#F8F6EF] whitespace-nowrap transition-colors duration-250 hover:border-[#DFC57B] hover:text-[#DFC57B] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#A88A36]"
              >
                <span>BIT & BITS CAFÉ</span>
              </a>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
};
