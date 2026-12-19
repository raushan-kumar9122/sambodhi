import React from 'react';
import {
  Armchair,
  ArrowRight,
  Compass,
  HeartHandshake,
  Trees,
} from 'lucide-react';
import { PHILOSOPHY_PILLARS, PhilosophyPillar } from '../../data/about';
import { useCms } from '../../context/CmsContext';
import { resolveSiteMediaSlot } from '../../data/cmsDefaults';
import { Reveal } from '../home/Reveal';

interface AboutStorySectionsProps {
  onNavigate: (href: string) => void;
}

const PILLAR_ICONS: Record<
  PhilosophyPillar['icon'],
  React.FC<{ className?: string; strokeWidth?: number }>
> = {
  trees: Trees,
  hospitality: HeartHandshake,
  comfort: Armchair,
  experiences: Compass,
};

export const AboutStorySections: React.FC<AboutStorySectionsProps> = ({
  onNavigate,
}) => {
  const { siteMedia } = useCms();
  const storyMedia = resolveSiteMediaSlot(siteMedia, 'aboutStory');
  const heritageMedia = resolveSiteMediaSlot(siteMedia, 'aboutHeritage');
  const visionMedia = resolveSiteMediaSlot(siteMedia, 'aboutVision');
  const missionMedia = resolveSiteMediaSlot(siteMedia, 'aboutMission');

  const scrollToOverview = () => {
    const el = document.getElementById('resort-overview');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } else {
      onNavigate('/experiences');
    }
  };

  return (
    <>
      {/* SECTION 3 — OUR STORY – THE BEGINNING (#our-story) */}
      <section
        id="our-story"
        aria-labelledby="our-story-heading"
        className="scroll-mt-24 bg-[#FFFFFF] py-20 md:py-28 lg:py-32"
      >
        <div className="mx-auto max-w-[1440px] px-6 sm:px-8 lg:px-12">
          <div className="grid grid-cols-1 items-stretch gap-12 lg:grid-cols-12 lg:gap-16">
            {/* Left: Large Resort Photograph */}
            <Reveal className="lg:col-span-6">
              <div className="group relative h-full min-h-[360px] overflow-hidden border border-[#173D32]/12 bg-[#F8F6EF] lg:min-h-[540px]">
                <img
                  src={storyMedia.src}
                  alt={storyMedia.alt}
                  referrerPolicy="no-referrer"
                  loading="lazy"
                  className="h-full w-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.03]"
                />
              </div>
            </Reveal>

            {/* Right: Storytelling Content */}
            <Reveal
              delayMs={120}
              className="flex flex-col justify-center lg:col-span-6 lg:pl-6"
            >
              <p className="text-[11px] font-semibold uppercase tracking-[0.26em] text-[#A88A36]">
                Our Story
              </p>

              <h2
                id="our-story-heading"
                className="mt-4 font-serif text-[clamp(2rem,3.4vw,3.15rem)] font-normal leading-[1.16] text-[#10291F] [text-wrap:balance]"
              >
                Beyond a Destination.
                <br />
                A Place to Belong.
              </h2>

              <div className="my-7 h-px w-14 bg-[#A88A36]" aria-hidden="true" />

              <div className="max-w-[540px] space-y-5 font-[family-name:var(--font-body)] text-[15.5px] font-normal leading-[1.82] text-[#292B28]/80">
                <p>
                  Sambodhi Retreat invites guests to experience a setting where comfort, hospitality and the beauty of the surroundings come together.
                </p>
                <p>
                  More than a place to stay, it is a destination to pause, reconnect and create moments worth remembering.
                </p>
                <p>
                  Every space and experience is an opportunity to discover a more meaningful way to escape the everyday.
                </p>
              </div>

              <div className="mt-10">
                <button
                  type="button"
                  onClick={scrollToOverview}
                  className="group inline-flex min-h-[48px] items-center gap-3 border border-[#173D32] bg-transparent px-7 py-3 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#173D32] whitespace-nowrap transition-colors duration-250 hover:bg-[#173D32] hover:text-[#FFFFFF] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#A88A36]"
                >
                  <span>EXPLORE THE RETREAT</span>
                  <ArrowRight
                    className="h-3.5 w-3.5 text-[#A88A36] transition-transform duration-250 group-hover:translate-x-1 group-hover:text-[#DFC57B]"
                    strokeWidth={1.8}
                    aria-hidden="true"
                  />
                </button>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* SECTION 4 — OUR HERITAGE */}
      <section
        id="our-heritage"
        aria-labelledby="heritage-heading"
        className="scroll-mt-24 border-y border-[#173D32]/10 bg-[#F8F6EF] py-20 md:py-28 lg:py-32"
      >
        <div className="mx-auto max-w-[1440px] px-6 sm:px-8 lg:px-12">
          <div className="grid grid-cols-1 items-stretch gap-12 lg:grid-cols-12 lg:gap-16">
            {/* Editorial Narrative Left */}
            <Reveal className="order-2 flex flex-col justify-center lg:order-1 lg:col-span-5">
              <p className="text-[11px] font-semibold uppercase tracking-[0.26em] text-[#A88A36]">
                Rooted in Our Identity
              </p>

              <h2
                id="heritage-heading"
                className="mt-4 font-serif text-[clamp(2rem,3.3vw,3.05rem)] font-normal leading-[1.16] text-[#10291F] [text-wrap:balance]"
              >
                The Heritage Behind the Sanctuary
              </h2>

              <div className="my-7 h-px w-14 bg-[#A88A36]" aria-hidden="true" />

              <div className="space-y-5 font-[family-name:var(--font-body)] text-[15.5px] font-normal leading-[1.82] text-[#292B28]/80">
                <p>
                  The identity of Sambodhi Retreat is reflected in its connection with its surroundings and its commitment to creating memorable hospitality experiences.
                </p>
                <p>
                  Its character brings together a sense of place, thoughtful spaces and the warmth of welcoming guests.
                </p>
              </div>

              <div className="mt-8 border-t border-[#173D32]/12 pt-6 text-[12px] tracking-[0.08em] text-[#173D32]/75">
                <span>Sense of Place</span>
                <span aria-hidden="true" className="mx-2.5 text-[#A88A36]">
                  ·
                </span>
                <span>Thoughtful Spaces</span>
                <span aria-hidden="true" className="mx-2.5 text-[#A88A36]">
                  ·
                </span>
                <span>Warm Hospitality</span>
              </div>
            </Reveal>

            {/* Large Landscape Photograph Right */}
            <Reveal delayMs={120} className="order-1 lg:order-2 lg:col-span-7">
              <div className="group relative h-full min-h-[340px] overflow-hidden border border-[#173D32]/12 bg-[#10291F] lg:min-h-[500px]">
                <img
                  src={heritageMedia.src}
                  alt={heritageMedia.alt}
                  referrerPolicy="no-referrer"
                  loading="lazy"
                  className="h-full w-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.03]"
                />
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* SECTION 5 — OUR PHILOSOPHY */}
      <section
        aria-labelledby="philosophy-heading"
        className="bg-[#173D32] py-20 text-[#F8F6EF] md:py-28 lg:py-32"
      >
        <div className="mx-auto max-w-[1440px] px-6 sm:px-8 lg:px-12">
          <Reveal className="mx-auto max-w-2xl text-center">
            <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-[#DFC57B]">
              What We Believe
            </p>
            <h2
              id="philosophy-heading"
              className="mt-4 font-serif text-[clamp(2rem,3.4vw,3.15rem)] font-normal leading-[1.16] text-[#FFFFFF] [text-wrap:balance]"
            >
              Rooted in Nature.
              <br />
              Inspired by Hospitality.
            </h2>
            <div className="mx-auto mt-7 h-px w-14 bg-[#A88A36]" aria-hidden="true" />
          </Reveal>

          <div className="mt-14 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4 lg:gap-7">
            {PHILOSOPHY_PILLARS.map((pillar, idx) => {
              const Icon = PILLAR_ICONS[pillar.icon];

              return (
                <Reveal key={pillar.number} delayMs={idx * 75}>
                  <article className="group flex h-full flex-col justify-between border border-[#A88A36]/28 bg-[#10291F]/55 p-8 transition-colors duration-300 hover:border-[#A88A36] hover:bg-[#10291F]/85">
                    <div>
                      <div className="flex items-center justify-between">
                        <div className="flex h-11 w-11 items-center justify-center border border-[#A88A36]/40 text-[#DFC57B] transition-colors duration-300 group-hover:border-[#DFC57B]">
                          <Icon className="h-5 w-5" strokeWidth={1.45} />
                        </div>
                        <span className="tabular-nums font-serif text-[14px] tracking-[0.14em] text-[#DFC57B]/80">
                          {pillar.number}.
                        </span>
                      </div>

                      <h3 className="mt-8 font-serif text-[23px] font-normal tracking-[0.02em] text-[#FFFFFF]">
                        {pillar.title}
                      </h3>

                      <div
                        className="my-4 h-px w-8 bg-[#A88A36]/55 transition-all duration-300 group-hover:w-12 group-hover:bg-[#DFC57B]"
                        aria-hidden="true"
                      />

                      <p className="font-[family-name:var(--font-body)] text-[14px] font-light leading-[1.75] text-[#F8F6EF]/80">
                        {pillar.description}
                      </p>
                    </div>
                  </article>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* SECTION 6 — OUR VISION & MISSION */}
      <section
        aria-labelledby="vision-mission-heading"
        className="border-b border-[#173D32]/10 bg-[#F8F6EF] py-20 md:py-28 lg:py-32"
      >
        <div className="mx-auto max-w-[1440px] px-6 sm:px-8 lg:px-12">
          <Reveal className="mx-auto max-w-2xl text-center">
            <p className="text-[11px] font-semibold uppercase tracking-[0.26em] text-[#A88A36]">
              Purpose & Direction
            </p>
            <h2
              id="vision-mission-heading"
              className="mt-3.5 font-serif text-[clamp(2rem,3.3vw,3rem)] font-normal leading-[1.18] text-[#10291F] [text-wrap:balance]"
            >
              Our Vision & Mission
            </h2>
            <div className="mx-auto mt-6 h-px w-12 bg-[#A88A36]/75" aria-hidden="true" />
          </Reveal>

          <div className="mt-14 grid grid-cols-1 gap-8 lg:grid-cols-2 lg:gap-10">
            {/* LEFT PANEL — OUR VISION */}
            <Reveal>
              <article className="group flex h-full flex-col border border-[#173D32]/12 bg-[#FFFFFF]">
                <div className="aspect-[16/10] w-full overflow-hidden bg-[#173D32]/8">
                  <img
                    src={visionMedia.src}
                    alt={visionMedia.alt}
                    referrerPolicy="no-referrer"
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.04]"
                  />
                </div>
                <div className="flex flex-1 flex-col justify-between p-8 sm:p-10">
                  <div>
                    <p className="text-[10.5px] font-semibold uppercase tracking-[0.26em] text-[#A88A36]">
                      Our Vision
                    </p>
                    <h3 className="mt-3 font-serif text-[28px] sm:text-[31px] font-normal leading-[1.2] text-[#10291F] [text-wrap:balance]">
                      Creating a Destination Worth Remembering.
                    </h3>
                    <div className="my-5 h-px w-12 bg-[#A88A36]/70" aria-hidden="true" />
                    <p className="font-[family-name:var(--font-body)] text-[15px] font-normal leading-[1.8] text-[#292B28]/78">
                      To create a welcoming retreat where guests can discover comfort, connection and memorable hospitality experiences.
                    </p>
                  </div>
                </div>
              </article>
            </Reveal>

            {/* RIGHT PANEL — OUR MISSION */}
            <Reveal delayMs={110}>
              <article className="group flex h-full flex-col border border-[#173D32]/12 bg-[#FFFFFF]">
                <div className="aspect-[16/10] w-full overflow-hidden bg-[#173D32]/8">
                  <img
                    src={missionMedia.src}
                    alt={missionMedia.alt}
                    referrerPolicy="no-referrer"
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.04]"
                  />
                </div>
                <div className="flex flex-1 flex-col justify-between p-8 sm:p-10">
                  <div>
                    <p className="text-[10.5px] font-semibold uppercase tracking-[0.26em] text-[#A88A36]">
                      Our Mission
                    </p>
                    <h3 className="mt-3 font-serif text-[28px] sm:text-[31px] font-normal leading-[1.2] text-[#10291F] [text-wrap:balance]">
                      Thoughtful Hospitality. Meaningful Experiences.
                    </h3>
                    <div className="my-5 h-px w-12 bg-[#A88A36]/70" aria-hidden="true" />
                    <p className="font-[family-name:var(--font-body)] text-[15px] font-normal leading-[1.8] text-[#292B28]/78">
                      To deliver warm hospitality through comfortable spaces, thoughtful experiences and a commitment to guest satisfaction.
                    </p>
                  </div>
                </div>
              </article>
            </Reveal>
          </div>
        </div>
      </section>
    </>
  );
};
