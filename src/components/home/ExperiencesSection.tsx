import React from 'react';
import { ArrowRight } from 'lucide-react';
import { useCms } from '../../context/CmsContext';
import { EXPERIENCE_CATEGORIES } from '../../data/homepage';
import { isSafePublicUrl } from '../../lib/firebase';
import { Reveal } from './Reveal';

interface ExperiencesSectionProps {
  onNavigate: (href: string) => void;
}

const BENTO_SPANS = [
  'lg:col-span-7',
  'lg:col-span-5',
  'lg:col-span-4',
  'lg:col-span-4',
  'lg:col-span-4',
];

export const ExperiencesSection: React.FC<ExperiencesSectionProps> = ({
  onNavigate,
}) => {
  const { experiences } = useCms();

  const displayExperiences =
    experiences.length > 0
      ? experiences.slice(0, 5).map((exp, idx) => {
          const fallback =
            EXPERIENCE_CATEGORIES.find(
              (c) => c.id === exp.slug || c.title.toLowerCase() === exp.name.toLowerCase(),
            ) ?? EXPERIENCE_CATEGORIES[idx % EXPERIENCE_CATEGORIES.length];
          const src =
            exp.featuredImage && isSafePublicUrl(exp.featuredImage)
              ? exp.featuredImage
              : fallback.media.src;
          return {
            id: exp.id,
            title: exp.name,
            eyebrow: exp.category || fallback.eyebrow,
            description: exp.tagline || exp.description || fallback.description,
            href: `/experiences#${exp.slug || fallback.id}`,
            featuredSpan: BENTO_SPANS[idx % BENTO_SPANS.length],
            media: {
              src,
              alt: `${exp.name} — Sambodhi Retreat`,
            },
          };
        })
      : EXPERIENCE_CATEGORIES;

  return (
    <section
      id="experiences-showcase"
      aria-labelledby="experiences-heading"
      className="bg-[#F8F6EF] py-20 md:py-28 lg:py-32"
    >
      <div className="mx-auto max-w-[1440px] px-6 sm:px-8 lg:px-12">
        <Reveal className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <p className="text-[11px] font-semibold uppercase tracking-[0.26em] text-[#A88A36]">
              Experiences & Amenities
            </p>
            <h2
              id="experiences-heading"
              className="mt-3.5 font-serif text-[clamp(2rem,3.4vw,3.15rem)] font-normal leading-[1.16] text-[#10291F] [text-wrap:balance]"
            >
              More Than Just a Stay
            </h2>
            <p className="mt-4 font-[family-name:var(--font-body)] text-[15.5px] font-normal leading-[1.72] text-[#292B28]/72">
              Slow mornings, refreshing waters, and peaceful spaces thoughtfully woven into nature.
            </p>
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

        {/* Asymmetric Editorial Bento Grid */}
        <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-12 lg:gap-7">
          {displayExperiences.map((item, idx) => {
            const isTopRow = idx < 2;

            return (
              <Reveal
                key={item.id}
                delayMs={idx * 70}
                className={`${item.featuredSpan} ${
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
                      ? 'min-h-[360px] lg:min-h-[440px]'
                      : 'min-h-[330px] lg:min-h-[370px]'
                  }`}
                >
                  <img
                    src={item.media.src}
                    alt={item.media.alt}
                    referrerPolicy="no-referrer"
                    loading="lazy"
                    className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.05]"
                  />

                  {/* Measured Contrast Scrim */}
                  <div
                    className="absolute inset-0 bg-gradient-to-t from-[#10291F]/90 via-[#10291F]/42 to-[#10291F]/10 transition-opacity duration-300 group-hover:from-[#10291F]/94"
                    aria-hidden="true"
                  />

                  <div className="relative z-10 p-7 lg:p-8">
                    <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-[#DFC57B]">
                      {item.eyebrow}
                    </p>
                    <h3 className="mt-2 font-serif text-[26px] lg:text-[28px] font-normal leading-[1.2] text-[#FFFFFF]">
                      {item.title}
                    </h3>
                    <p className="mt-2.5 max-w-[440px] font-[family-name:var(--font-body)] text-[13.5px] font-light leading-[1.65] text-[#F8F6EF]/84">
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
  );
};
