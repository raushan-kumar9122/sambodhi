import React from 'react';
import { Compass, Home, MapPin, Utensils } from 'lucide-react';
import { TrustHighlight, WHY_CHOOSE_HIGHLIGHTS } from '../../data/homepage';
import { Reveal } from './Reveal';

const ICON_MAP: Record<TrustHighlight['iconName'], React.FC<{ className?: string; strokeWidth?: number }>> = {
  compass: Compass,
  home: Home,
  utensils: Utensils,
  mapPin: MapPin,
};

export const WhyChooseSection: React.FC = () => {
  return (
    <section
      aria-labelledby="why-choose-heading"
      className="border-y border-[#173D32]/10 bg-[#F8F6EF] py-20 md:py-24 lg:py-28"
    >
      <div className="mx-auto max-w-[1440px] px-6 sm:px-8 lg:px-12">
        <Reveal className="mx-auto max-w-2xl text-center">
          <p className="text-[11px] font-semibold uppercase tracking-[0.26em] text-[#A88A36]">
            Why Choose Sambodhi
          </p>
          <h2
            id="why-choose-heading"
            className="mt-3.5 font-serif text-[clamp(1.9rem,3.2vw,2.95rem)] font-normal leading-[1.18] text-[#10291F] [text-wrap:balance]"
          >
            Experience the Sambodhi Difference
          </h2>
          <div className="mx-auto mt-6 h-px w-12 bg-[#A88A36]/70" aria-hidden="true" />
        </Reveal>

        <div className="mt-14 grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4 lg:gap-0 lg:divide-x lg:divide-[#173D32]/12">
          {WHY_CHOOSE_HIGHLIGHTS.map((highlight, idx) => {
            const Icon = ICON_MAP[highlight.iconName];

            return (
              <Reveal
                key={highlight.id}
                delayMs={idx * 70}
                className="flex flex-col items-start lg:px-8 first:lg:pl-0 last:lg:pr-0"
              >
                <div className="flex h-12 w-12 items-center justify-center border border-[#A88A36]/45 bg-[#FFFFFF]">
                  <Icon
                    className="h-5 w-5 text-[#A88A36]"
                    strokeWidth={1.5}
                  />
                </div>

                <h3 className="mt-6 font-serif text-[21px] font-normal leading-[1.3] text-[#10291F]">
                  {highlight.title}
                </h3>

                <p className="mt-3 font-[family-name:var(--font-body)] text-[14px] font-normal leading-[1.72] text-[#292B28]/74">
                  {highlight.description}
                </p>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
};
