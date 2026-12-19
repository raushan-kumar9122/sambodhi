import React from 'react';
import { ArrowRight } from 'lucide-react';
import { useCms } from '../../context/CmsContext';
import { resolveSiteMediaSlot } from '../../data/cmsDefaults';
import { RESORT_CONTACT } from '../../data/homepage';
import { Reveal } from './Reveal';

interface DiscoverSectionProps {
  onNavigate: (href: string) => void;
}

export const DiscoverSection: React.FC<DiscoverSectionProps> = ({ onNavigate }) => {
  const { siteMedia, global } = useCms();
  const discoverMedia = resolveSiteMediaSlot(siteMedia, 'homeDiscover');

  return (
    <section
      id="discover-sambodhi"
      aria-labelledby="discover-heading"
      className="bg-[#F8F6EF] py-20 md:py-28 lg:py-32"
    >
      <div className="mx-auto max-w-[1440px] px-6 sm:px-8 lg:px-12">
        <div className="grid grid-cols-1 items-stretch gap-12 lg:grid-cols-12 lg:gap-16">
          {/* LEFT — Large Editorial Resort Photograph */}
          <Reveal className="lg:col-span-6">
            <div className="group relative h-full min-h-[360px] overflow-hidden border border-[#173D32]/12 bg-[#173D32]/5 lg:min-h-[540px]">
              <img
                src={discoverMedia.src}
                alt={discoverMedia.alt}
                referrerPolicy="no-referrer"
                loading="lazy"
                className="h-full w-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.03]"
              />
            </div>
          </Reveal>

          {/* RIGHT — Editorial Sanctuary Narrative */}
          <Reveal delayMs={120} className="flex flex-col justify-center lg:col-span-6 lg:pl-6">
            <p className="text-[11px] font-semibold uppercase tracking-[0.26em] text-[#A88A36]">
              The Art of Escape
            </p>

            <h2
              id="discover-heading"
              className="mt-4 font-serif text-[clamp(2rem,3.4vw,3.15rem)] font-normal leading-[1.16] text-[#10291F] [text-wrap:balance]"
            >
              Where Nature Meets
              <br />
              Exceptional Hospitality
            </h2>

            <div className="my-7 h-px w-14 bg-[#A88A36]" aria-hidden="true" />

            <p className="max-w-[540px] font-[family-name:var(--font-body)] text-[15.5px] font-normal leading-[1.82] text-[#292B28]/82">
              Welcome to Sambodhi Retreat, a destination designed for relaxation, memorable experiences and meaningful moments. Discover a welcoming atmosphere surrounded by beautiful spaces and thoughtful hospitality.
            </p>

            <p className="mt-5 max-w-[540px] font-[family-name:var(--font-body)] text-[14.5px] font-normal leading-[1.78] text-[#292B28]/68">
              Set along Uttrayan NH-2 in Gobindpur, Dhanbad, the sanctuary brings together peaceful greenery, distinctive cottages, relaxed dining, and graceful celebration spaces.
            </p>

            {/* Quiet unboxed editorial metadata */}
            <div className="mt-8 flex flex-wrap items-center gap-x-3 gap-y-1 border-t border-[#173D32]/12 pt-6 text-[12px] tracking-[0.06em] text-[#173D32]/75">
              <span>{global.shortAddress || RESORT_CONTACT.shortAddress}</span>
              <span aria-hidden="true" className="text-[#A88A36]">
                ·
              </span>
              <span className="tabular-nums">{global.phoneDisplay || RESORT_CONTACT.phoneDisplay}</span>
            </div>

            <div className="mt-9">
              <a
                href="/about"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('/about');
                }}
                className="group inline-flex min-h-[48px] items-center gap-3 border border-[#173D32] bg-transparent px-7 py-3 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#173D32] whitespace-nowrap transition-colors duration-250 hover:bg-[#173D32] hover:text-[#FFFFFF] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#A88A36]"
              >
                <span>DISCOVER OUR STORY</span>
                <ArrowRight
                  className="h-3.5 w-3.5 text-[#A88A36] transition-transform duration-250 group-hover:translate-x-1 group-hover:text-[#DFC57B]"
                  strokeWidth={1.8}
                  aria-hidden="true"
                />
              </a>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
};
