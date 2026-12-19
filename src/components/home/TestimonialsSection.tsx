import React, { useState } from 'react';
import { ArrowRight, ChevronLeft, ChevronRight, Quote, Star } from 'lucide-react';
import { useCms } from '../../context/CmsContext';
import { VERIFIED_TESTIMONIALS } from '../../data/homepage';
import { Reveal } from './Reveal';

interface TestimonialsSectionProps {
  onNavigate: (href: string) => void;
}

export const TestimonialsSection: React.FC<TestimonialsSectionProps> = ({
  onNavigate,
}) => {
  const { testimonials } = useCms();
  const [activeIndex, setActiveIndex] = useState(0);

  const displayReviews =
    testimonials.length > 0
      ? testimonials.map((t) => ({
          id: t.id,
          guestName: t.guestName,
          stayContext: [t.guestOrigin, t.stayContext].filter(Boolean).join(' · ') || 'Verified Guest Stay',
          review: t.quote,
          verifiedRating: t.rating,
          guestPhoto: undefined,
        }))
      : VERIFIED_TESTIMONIALS;

  const hasVerifiedReviews = displayReviews.length > 0;
  const safeIndex = hasVerifiedReviews ? activeIndex % displayReviews.length : 0;

  const handlePrev = () => {
    if (!hasVerifiedReviews) return;
    setActiveIndex((prev) =>
      prev === 0 ? displayReviews.length - 1 : prev - 1,
    );
  };

  const handleNext = () => {
    if (!hasVerifiedReviews) return;
    setActiveIndex((prev) =>
      prev === displayReviews.length - 1 ? 0 : prev + 1,
    );
  };

  const activeReview = hasVerifiedReviews ? displayReviews[safeIndex] : null;

  return (
    <section
      aria-labelledby="testimonials-heading"
      className="bg-[#FFFFFF] py-20 md:py-28 lg:py-32"
    >
      <div className="mx-auto max-w-[1440px] px-6 sm:px-8 lg:px-12">
        <Reveal className="mx-auto max-w-2xl text-center">
          <p className="text-[11px] font-semibold uppercase tracking-[0.26em] text-[#A88A36]">
            Guest Reflections
          </p>
          <h2
            id="testimonials-heading"
            className="mt-3.5 font-serif text-[clamp(2rem,3.4vw,3.1rem)] font-normal leading-[1.16] text-[#10291F] [text-wrap:balance]"
          >
            Moments That Stay With You
          </h2>
          <div className="mx-auto mt-6 h-px w-12 bg-[#A88A36]/70" aria-hidden="true" />
        </Reveal>

        <Reveal delayMs={100} className="mx-auto mt-14 max-w-4xl">
          {activeReview ? (
            /* Verified Guest Review Carousel View */
            <div className="border border-[#173D32]/12 bg-[#F8F6EF] px-8 py-12 text-center sm:px-14 sm:py-16">
              <Quote
                className="mx-auto h-7 w-7 text-[#A88A36]/70"
                strokeWidth={1.3}
                aria-hidden="true"
              />

              <blockquote className="mt-6 font-serif text-[22px] sm:text-[26px] font-normal italic leading-[1.55] text-[#10291F]">
                “{activeReview.review}”
              </blockquote>

              {typeof activeReview.verifiedRating === 'number' ? (
                <div
                  className="mt-6 flex items-center justify-center gap-1"
                  aria-label={`Verified rating: ${activeReview.verifiedRating} out of 5`}
                >
                  {Array.from({ length: activeReview.verifiedRating }).map((_, idx) => (
                    <Star
                      key={idx}
                      className="h-3.5 w-3.5 fill-[#A88A36] text-[#A88A36]"
                      aria-hidden="true"
                    />
                  ))}
                </div>
              ) : null}

              <div className="mt-6 flex flex-col items-center">
                {activeReview.guestPhoto ? (
                  <img
                    src={activeReview.guestPhoto}
                    alt={activeReview.guestName}
                    referrerPolicy="no-referrer"
                    className="mb-3 h-12 w-12 rounded-full object-cover"
                  />
                ) : null}
                <p className="text-[12.5px] font-semibold uppercase tracking-[0.16em] text-[#173D32]">
                  {activeReview.guestName}
                </p>
                <p className="mt-1 text-[12px] text-[#292B28]/60">
                  {activeReview.stayContext}
                </p>
              </div>

              {displayReviews.length > 1 ? (
                <div className="mt-9 flex items-center justify-center gap-4">
                  <button
                    type="button"
                    onClick={handlePrev}
                    aria-label="Previous guest review"
                    className="inline-flex h-10 w-10 items-center justify-center border border-[#173D32]/20 bg-[#FFFFFF] text-[#173D32] transition-colors duration-200 hover:border-[#A88A36] hover:text-[#A88A36]"
                  >
                    <ChevronLeft className="h-4 w-4" strokeWidth={1.6} />
                  </button>
                  <span className="tabular-nums text-[11px] tracking-[0.18em] text-[#173D32]/65">
                    {String(safeIndex + 1).padStart(2, '0')} /{' '}
                    {String(displayReviews.length).padStart(2, '0')}
                  </span>
                  <button
                    type="button"
                    onClick={handleNext}
                    aria-label="Next guest review"
                    className="inline-flex h-10 w-10 items-center justify-center border border-[#173D32]/20 bg-[#FFFFFF] text-[#173D32] transition-colors duration-200 hover:border-[#A88A36] hover:text-[#A88A36]"
                  >
                    <ChevronRight className="h-4 w-4" strokeWidth={1.6} />
                  </button>
                </div>
              ) : null}
            </div>
          ) : (
            /* Clean Editorial Development Placeholder — Strictly Zero Fabricated Reviews */
            <div className="border border-[#173D32]/12 bg-[#F8F6EF] px-8 py-12 text-center sm:px-14 sm:py-16">
              <Quote
                className="mx-auto h-7 w-7 text-[#A88A36]/65"
                strokeWidth={1.3}
                aria-hidden="true"
              />

              <p className="mt-5 font-serif text-[22px] sm:text-[25px] font-normal leading-[1.45] text-[#10291F] [text-wrap:balance]">
                Verified Guest Reviews Coming Soon
              </p>

              <p className="mx-auto mt-3.5 max-w-xl font-[family-name:var(--font-body)] text-[14.5px] font-normal leading-[1.75] text-[#292B28]/70">
                Sambodhi Retreat publishes only authentic, verified reflections from our guests. This carousel is ready to display confirmed guest stories and verified ratings as they are curated.
              </p>

              <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
                <a
                  href="/contact"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate('/contact');
                  }}
                  className="group inline-flex min-h-[46px] items-center gap-2.5 border border-[#173D32]/25 bg-[#FFFFFF] px-6 py-2.5 text-[11px] font-semibold uppercase tracking-[0.17em] text-[#173D32] transition-colors duration-200 hover:border-[#173D32] hover:bg-[#173D32] hover:text-[#FFFFFF] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#A88A36]"
                >
                  <span>SHARE YOUR STAY EXPERIENCE</span>
                  <ArrowRight
                    className="h-3.5 w-3.5 text-[#A88A36] transition-transform duration-200 group-hover:translate-x-1 group-hover:text-[#DFC57B]"
                    strokeWidth={1.75}
                    aria-hidden="true"
                  />
                </a>
              </div>
            </div>
          )}
        </Reveal>
      </div>
    </section>
  );
};
