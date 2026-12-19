import React, { useState } from 'react';
import {
  ArrowRight,
  Calendar,
  ChevronDown,
  MapPin,
  Phone,
  Play,
  Star,
} from 'lucide-react';
import { useCms } from '../../context/CmsContext';
import { CmsPageRecord, PageSectionBlock } from '../../types/cms';
import { isSafePublicUrl } from '../../lib/firebase';

interface CmsDynamicPageProps {
  page: CmsPageRecord;
  onNavigate: (href: string) => void;
}

function SafeParagraphs({ text, dark = false }: { text: string; dark?: boolean }) {
  const paragraphs = text
    .split(/\n\n+/)
    .map((p) => p.trim())
    .filter(Boolean);

  return (
    <div className="space-y-4">
      {paragraphs.map((para, idx) => (
        <p
          key={idx}
          className={`font-[family-name:var(--font-body)] text-[15px] leading-[1.82] ${
            dark ? 'text-[#F8F6EF]/84' : 'text-[#292B28]/80'
          }`}
        >
          {para}
        </p>
      ))}
    </div>
  );
}

function FaqAccordionBlock({ items }: { items: { title: string; detail: string }[] }) {
  const [openIdx, setOpenIdx] = useState<number | null>(0);
  return (
    <div className="mt-10 divide-y divide-[#173D32]/14 border-y border-[#173D32]/14">
      {items.map((item, idx) => {
        const isOpen = openIdx === idx;
        return (
          <div key={idx} className="py-5">
            <button
              type="button"
              onClick={() => setOpenIdx(isOpen ? null : idx)}
              aria-expanded={isOpen}
              className="flex w-full items-center justify-between gap-4 text-left"
            >
              <span className="font-serif text-lg text-[#10291F]">{item.title}</span>
              <ChevronDown
                className={`h-4 w-4 shrink-0 text-[#A88A36] transition-transform duration-200 ${
                  isOpen ? 'rotate-180' : ''
                }`}
              />
            </button>
            {isOpen ? (
              <p className="mt-3 max-w-3xl font-[family-name:var(--font-body)] text-[14.5px] leading-[1.78] text-[#292B28]/78">
                {item.detail}
              </p>
            ) : null}
          </div>
        );
      })}
    </div>
  );
}

export const CmsSectionRenderer: React.FC<{
  section: PageSectionBlock;
  onNavigate: (href: string) => void;
}> = ({ section, onNavigate }) => {
  const { accommodations, diningItems, experiences, gallery, testimonials, global } = useCms();

  if (!section.visible) return null;

  const isDark =
    section.backgroundTone === 'forest' || section.backgroundTone === 'deep-green';
  const bgClass =
    section.backgroundTone === 'forest'
      ? 'bg-[var(--color-forest)] text-[#F8F6EF]'
      : section.backgroundTone === 'deep-green'
        ? 'bg-[var(--color-deep-green)] text-[#F8F6EF]'
        : section.backgroundTone === 'white'
          ? 'bg-[var(--color-soft-white)] text-[var(--color-charcoal)]'
          : 'bg-[var(--color-ivory)] text-[var(--color-charcoal)]';

  const safeHref = (href: string) => (isSafePublicUrl(href) ? href : '/');
  const handleAction = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    if (href.startsWith('/')) {
      e.preventDefault();
      onNavigate(href);
    }
  };

  if (section.type === 'hero') {
    return (
      <section className="relative overflow-hidden bg-[var(--color-deep-green)] py-24 text-[#F8F6EF] md:py-32">
        {section.imageUrl && isSafePublicUrl(section.imageUrl) ? (
          <>
            <img
              src={section.imageUrl}
              alt={section.imageAlt || section.heading}
              referrerPolicy="no-referrer"
              className="absolute inset-0 h-full w-full object-cover opacity-38"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#10291F]/90 via-[#10291F]/55 to-[#10291F]/40" />
          </>
        ) : null}
        <div className="relative mx-auto max-w-5xl px-6 text-center">
          {section.eyebrow ? (
            <p className="text-[11px] font-semibold uppercase tracking-[0.26em] text-[#DFC57B]">
              {section.eyebrow}
            </p>
          ) : null}
          <h2 className="mt-4 font-serif text-[clamp(2.2rem,4.4vw,3.8rem)] font-normal leading-[1.14] text-[#FFFFFF]">
            {section.heading}
          </h2>
          {section.subheading ? (
            <p className="mx-auto mt-5 max-w-2xl font-[family-name:var(--font-body)] text-[16px] leading-[1.78] text-[#F8F6EF]/84">
              {section.subheading}
            </p>
          ) : null}
          {section.ctaLabel ? (
            <div className="mt-9 flex flex-wrap items-center justify-center gap-4">
              <a
                href={safeHref(section.ctaHref || '/book-your-stay')}
                onClick={(e) => handleAction(e, safeHref(section.ctaHref || '/book-your-stay'))}
                className="inline-flex min-h-[46px] items-center gap-2.5 bg-[var(--color-gold)] px-7 py-3 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#10291F] transition-colors hover:bg-[#FFFFFF]"
              >
                <span>{section.ctaLabel}</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </a>
              {section.secondaryCtaLabel ? (
                <a
                  href={safeHref(section.secondaryCtaHref || '/about')}
                  onClick={(e) => handleAction(e, safeHref(section.secondaryCtaHref || '/about'))}
                  className="inline-flex min-h-[46px] items-center gap-2 border border-[#DFC57B]/50 px-7 py-3 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#F8F6EF] transition-colors hover:border-[#FFFFFF] hover:bg-[#FFFFFF]/10"
                >
                  <span>{section.secondaryCtaLabel}</span>
                </a>
              ) : null}
            </div>
          ) : null}
        </div>
      </section>
    );
  }

  return (
    <section className={`${bgClass} py-16 md:py-24`}>
      <div className="mx-auto max-w-[1320px] px-6 sm:px-8 lg:px-12">
        {/* Header block */}
        <div
          className={
            section.alignment === 'center' ? 'mx-auto max-w-3xl text-center' : 'max-w-3xl'
          }
        >
          {section.eyebrow ? (
            <p
              className={`text-[11px] font-semibold uppercase tracking-[0.25em] ${
                isDark ? 'text-[#DFC57B]' : 'text-[var(--color-gold)]'
              }`}
            >
              {section.eyebrow}
            </p>
          ) : null}
          {section.heading ? (
            <h2
              className={`mt-3 font-serif text-[clamp(1.85rem,3.4vw,2.85rem)] font-normal leading-[1.18] ${
                isDark ? 'text-[#FFFFFF]' : 'text-[var(--color-deep-green)]'
              }`}
            >
              {section.heading}
            </h2>
          ) : null}
          {section.subheading ? (
            <p
              className={`mt-4 font-[family-name:var(--font-body)] text-[15.5px] leading-[1.78] ${
                isDark ? 'text-[#F8F6EF]/80' : 'text-[#292B28]/74'
              }`}
            >
              {section.subheading}
            </p>
          ) : null}
        </div>

        {/* Section-specific dynamic content */}
        {section.type === 'text_image' ? (
          <div className="mt-12 grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
            <div className="lg:col-span-6">
              {section.body ? <SafeParagraphs text={section.body} dark={isDark} /> : null}
              {section.ctaLabel ? (
                <a
                  href={safeHref(section.ctaHref || '/book-your-stay')}
                  onClick={(e) => handleAction(e, safeHref(section.ctaHref || '/book-your-stay'))}
                  className="mt-7 inline-flex min-h-[44px] items-center gap-2 border border-[var(--color-forest)] px-6 py-2.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-[var(--color-forest)] transition-colors hover:bg-[var(--color-forest)] hover:text-[#FFFFFF]"
                >
                  <span>{section.ctaLabel}</span>
                  <ArrowRight className="h-3.5 w-3.5 text-[var(--color-gold)]" />
                </a>
              ) : null}
            </div>
            {section.imageUrl && isSafePublicUrl(section.imageUrl) ? (
              <div className="lg:col-span-6">
                <img
                  src={section.imageUrl}
                  alt={section.imageAlt || section.heading}
                  referrerPolicy="no-referrer"
                  className="h-[380px] w-full object-cover"
                />
              </div>
            ) : null}
          </div>
        ) : null}

        {section.type === 'story_block' || section.type === 'custom_content' ? (
          <div className={`mt-8 ${section.alignment === 'center' ? 'mx-auto max-w-3xl text-center' : 'max-w-3xl'}`}>
            {section.body ? <SafeParagraphs text={section.body} dark={isDark} /> : null}
            {section.items && section.items.length > 0 ? (
              <div className="mt-8 grid grid-cols-1 gap-6 text-left sm:grid-cols-2">
                {section.items.map((item, idx) => (
                  <div key={idx} className="border border-[#173D32]/12 bg-[#FFFFFF] p-6">
                    <h3 className="font-serif text-lg text-[#10291F]">{item.title}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-[#292B28]/75">{item.detail}</p>
                  </div>
                ))}
              </div>
            ) : null}
          </div>
        ) : null}

        {section.type === 'accommodations_showcase' ? (
          <div className="mt-12 grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
            {accommodations.length > 0 ? (
              accommodations.map((room) => (
                <article
                  key={room.id}
                  id={room.slug}
                  className="flex flex-col border border-[#173D32]/12 bg-[#FFFFFF]"
                >
                  {room.featuredImage && isSafePublicUrl(room.featuredImage) ? (
                    <div className="aspect-[16/10] overflow-hidden bg-[#10291F]/5">
                      <img
                        src={room.featuredImage}
                        alt={room.name}
                        referrerPolicy="no-referrer"
                        className="h-full w-full object-cover transition-transform duration-500 hover:scale-[1.03]"
                      />
                    </div>
                  ) : null}
                  <div className="flex flex-1 flex-col p-6">
                    <p className="text-[10.5px] font-semibold uppercase tracking-[0.2em] text-[#A88A36]">
                      {room.category}
                    </p>
                    <h3 className="mt-2 font-serif text-2xl text-[#10291F]">{room.name}</h3>
                    <p className="mt-2.5 flex-1 text-sm leading-relaxed text-[#292B28]/76">
                      {room.description || room.tagline}
                    </p>
                    {room.highlights.length > 0 ? (
                      <ul className="mt-4 space-y-1.5 border-t border-[#173D32]/10 pt-4 text-xs text-[#292B28]/75">
                        {room.highlights.slice(0, 4).map((h, i) => (
                          <li key={i}>· {h}</li>
                        ))}
                      </ul>
                    ) : null}
                    <div className="mt-6 flex items-center justify-between border-t border-[#173D32]/10 pt-4">
                      <span className="text-xs text-[#292B28]/65">{room.rateNote || 'Rates on enquiry'}</span>
                      <button
                        type="button"
                        onClick={() =>
                          onNavigate(`/book-your-stay?room=${encodeURIComponent(room.name)}`)
                        }
                        className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#173D32] hover:text-[#A88A36]"
                      >
                        <span>Enquire</span>
                        <ArrowRight className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                </article>
              ))
            ) : (
              <p className="col-span-full border border-[#173D32]/12 bg-[#FFFFFF] p-8 text-sm text-[#292B28]/70">
                Accommodation categories are being curated by the Sambodhi Retreat team. Contact +91 72800 23024 for residence details.
              </p>
            )}
          </div>
        ) : null}

        {section.type === 'experiences_grid' ? (
          <div className="mt-12 grid grid-cols-1 gap-8 md:grid-cols-2">
            {experiences.length > 0 ? (
              experiences.map((exp) => (
                <article
                  key={exp.id}
                  id={exp.slug}
                  className="grid grid-cols-1 border border-[#173D32]/12 bg-[#F8F6EF] sm:grid-cols-12"
                >
                  {exp.featuredImage && isSafePublicUrl(exp.featuredImage) ? (
                    <div className="sm:col-span-5">
                      <img
                        src={exp.featuredImage}
                        alt={exp.name}
                        referrerPolicy="no-referrer"
                        className="h-full min-h-[220px] w-full object-cover"
                      />
                    </div>
                  ) : null}
                  <div className="p-6 sm:col-span-7">
                    <p className="text-[10.5px] font-semibold uppercase tracking-[0.2em] text-[#A88A36]">
                      {exp.category}
                    </p>
                    <h3 className="mt-2 font-serif text-2xl text-[#10291F]">{exp.name}</h3>
                    <p className="mt-2.5 text-sm leading-relaxed text-[#292B28]/78">
                      {exp.description || exp.tagline}
                    </p>
                    {exp.timingNote ? (
                      <p className="mt-4 text-xs text-[#173D32]/75">{exp.timingNote}</p>
                    ) : null}
                  </div>
                </article>
              ))
            ) : (
              <p className="col-span-full border border-[#173D32]/12 bg-[#F8F6EF] p-8 text-sm text-[#292B28]/70">
                Curated experiences are updated through the Experiences Manager.
              </p>
            )}
          </div>
        ) : null}

        {section.type === 'dining_section' ? (
          <div className="mt-12 grid grid-cols-1 gap-8 md:grid-cols-3">
            {diningItems.length > 0 ? (
              diningItems.map((venue) => (
                <article
                  key={venue.id}
                  id={venue.slug}
                  className="border border-[#173D32]/12 bg-[#FFFFFF]"
                >
                  {venue.featuredImage && isSafePublicUrl(venue.featuredImage) ? (
                    <img
                      src={venue.featuredImage}
                      alt={venue.name}
                      referrerPolicy="no-referrer"
                      className="h-52 w-full object-cover"
                    />
                  ) : null}
                  <div className="p-6">
                    <p className="text-[10.5px] font-semibold uppercase tracking-[0.2em] text-[#A88A36]">
                      {venue.venueType}
                    </p>
                    <h3 className="mt-2 font-serif text-2xl text-[#10291F]">{venue.name}</h3>
                    <p className="mt-2.5 text-sm leading-relaxed text-[#292B28]/76">
                      {venue.description || venue.tagline}
                    </p>
                    {venue.menuHighlights.length > 0 ? (
                      <ul className="mt-4 space-y-1 border-t border-[#173D32]/10 pt-3 text-xs text-[#292B28]/75">
                        {venue.menuHighlights.slice(0, 4).map((m, i) => (
                          <li key={i}>· {m}</li>
                        ))}
                      </ul>
                    ) : null}
                  </div>
                </article>
              ))
            ) : (
              <p className="col-span-full border border-[#173D32]/12 bg-[#FFFFFF] p-8 text-sm text-[#292B28]/70">
                Dining venues are managed via the Dining Manager.
              </p>
            )}
          </div>
        ) : null}

        {section.type === 'gallery' ? (
          <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {gallery.length > 0 ? (
              gallery.map((item) => (
                <figure key={item.id} className="group border border-[#173D32]/12 bg-[#F8F6EF]">
                  <div className="relative aspect-[4/3] overflow-hidden bg-[#10291F]/10">
                    {item.mediaType === 'video' ? (
                      <a
                        href={safeHref(item.url)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex h-full w-full flex-col items-center justify-center bg-[#10291F] text-[#F8F6EF]"
                      >
                        <Play className="h-10 w-10 text-[#DFC57B]" />
                        <span className="mt-2 text-xs uppercase tracking-[0.18em]">Watch Video</span>
                      </a>
                    ) : (
                      <img
                        src={safeHref(item.url)}
                        alt={item.altText || item.title}
                        referrerPolicy="no-referrer"
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                      />
                    )}
                  </div>
                  <figcaption className="p-4">
                    <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#A88A36]">
                      {item.category}
                    </p>
                    <p className="mt-1 font-serif text-base text-[#10291F]">{item.title}</p>
                    {item.caption ? (
                      <p className="mt-1 text-xs text-[#292B28]/70">{item.caption}</p>
                    ) : null}
                  </figcaption>
                </figure>
              ))
            ) : (
              <p className="col-span-full border border-[#173D32]/12 bg-[#F8F6EF] p-8 text-sm text-[#292B28]/70">
                Curated resort photography and videos can be added in the Gallery Manager.
              </p>
            )}
          </div>
        ) : null}

        {section.type === 'testimonials' ? (
          <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-3">
            {testimonials.length > 0 ? (
              testimonials.map((t) => (
                <blockquote
                  key={t.id}
                  className="flex flex-col justify-between border border-[#173D32]/14 bg-[#FFFFFF] p-7"
                >
                  <div>
                    <div className="flex items-center gap-1 text-[#A88A36]">
                      {Array.from({ length: Math.round(t.rating) }).map((_, i) => (
                        <Star key={i} className="h-3.5 w-3.5 fill-current" />
                      ))}
                    </div>
                    <p className="mt-4 font-serif text-[17px] leading-relaxed text-[#10291F]">
                      “{t.quote}”
                    </p>
                  </div>
                  <footer className="mt-6 border-t border-[#173D32]/10 pt-4 text-xs text-[#292B28]/70">
                    <p className="font-semibold text-[#10291F]">{t.guestName}</p>
                    {t.guestOrigin || t.stayContext ? (
                      <p className="mt-0.5">
                        {[t.guestOrigin, t.stayContext].filter(Boolean).join(' · ')}
                      </p>
                    ) : null}
                  </footer>
                </blockquote>
              ))
            ) : (
              <p className="col-span-full border border-[#173D32]/12 bg-[#FFFFFF] p-8 text-center text-sm text-[#292B28]/70">
                Verified guest reviews published through the Testimonials Manager will appear here.
              </p>
            )}
          </div>
        ) : null}

        {section.type === 'faq_accordion' ? (
          <FaqAccordionBlock items={section.items || []} />
        ) : null}

        {section.type === 'location_map' ? (
          <div className="mt-10 grid grid-cols-1 gap-8 border border-[#173D32]/14 bg-[#FFFFFF] p-8 md:grid-cols-2">
            <div>
              <p className="text-[10.5px] font-semibold uppercase tracking-[0.2em] text-[#A88A36]">
                Address & Concierge
              </p>
              <div className="mt-4 space-y-3 text-sm text-[#292B28]/82">
                <p className="flex items-start gap-2.5">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#A88A36]" />
                  <span>{global.fullAddress}</span>
                </p>
                <p className="flex items-center gap-2.5">
                  <Phone className="h-4 w-4 shrink-0 text-[#A88A36]" />
                  <a href={global.phoneHref} className="font-medium text-[#10291F] hover:text-[#A88A36]">
                    {global.phoneDisplay}
                  </a>
                </p>
              </div>
              {section.body ? (
                <div className="mt-5">
                  <SafeParagraphs text={section.body} />
                </div>
              ) : null}
            </div>
            <div className="flex flex-col justify-between bg-[#F8F6EF] p-6">
              <div>
                <p className="text-[10.5px] font-semibold uppercase tracking-[0.2em] text-[#A88A36]">
                  Arrival Guidance
                </p>
                <p className="mt-3 text-sm leading-relaxed text-[#292B28]/78">
                  Located directly along Uttrayan NH-2 in Jealgora, Gobindpur, Dhanbad. Reach our desk for arrival coordination, airport or railway transfers, and event site visits.
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('/book-your-stay')}
                className="mt-6 inline-flex min-h-[44px] w-fit items-center gap-2 bg-[#173D32] px-6 py-2.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#FFFFFF] hover:bg-[#10291F]"
              >
                <Calendar className="h-3.5 w-3.5 text-[#DFC57B]" />
                <span>Send Stay Enquiry</span>
              </button>
            </div>
          </div>
        ) : null}

        {section.type === 'cta_banner' ? (
          <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
            {section.ctaLabel ? (
              <a
                href={safeHref(section.ctaHref || '/book-your-stay')}
                onClick={(e) => handleAction(e, safeHref(section.ctaHref || '/book-your-stay'))}
                className="inline-flex min-h-[46px] items-center gap-2.5 bg-[#A88A36] px-7 py-3 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#10291F] transition-colors hover:bg-[#FFFFFF]"
              >
                <span>{section.ctaLabel}</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </a>
            ) : null}
            {section.secondaryCtaLabel ? (
              <a
                href={section.secondaryCtaHref.startsWith('tel:') ? section.secondaryCtaHref : safeHref(section.secondaryCtaHref)}
                onClick={(e) => {
                  if (section.secondaryCtaHref.startsWith('/')) {
                    handleAction(e, section.secondaryCtaHref);
                  }
                }}
                className="inline-flex min-h-[46px] items-center gap-2 border border-[#DFC57B]/50 px-7 py-3 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#F8F6EF] transition-colors hover:bg-[#FFFFFF]/10"
              >
                <span>{section.secondaryCtaLabel}</span>
              </a>
            ) : null}
          </div>
        ) : null}
      </div>
    </section>
  );
};

export const CmsDynamicPage: React.FC<CmsDynamicPageProps> = ({ page, onNavigate }) => {
  const { offers, celebrations } = useCms();
  const isOffersPage = page.slug === '/offers';
  const isEventsPage = page.slug === '/events';

  return (
    <main>
      {/* Editorial Page Header */}
      <section className="relative overflow-hidden bg-[#10291F] py-20 text-[#F8F6EF] md:py-28">
        {page.heroImage && isSafePublicUrl(page.heroImage) ? (
          <>
            <img
              src={page.heroImage}
              alt={page.title}
              referrerPolicy="no-referrer"
              className="absolute inset-0 h-full w-full object-cover opacity-35"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#10291F]/90 via-[#10291F]/60 to-[#10291F]/40" />
          </>
        ) : null}
        <div className="relative mx-auto max-w-4xl px-6 text-center">
          <p className="text-[11px] font-semibold uppercase tracking-[0.26em] text-[#DFC57B]">
            SAMBODHI RETREAT
          </p>
          <h1 className="mt-4 font-serif text-[clamp(2.25rem,4.5vw,3.75rem)] font-normal leading-[1.15] text-[#FFFFFF]">
            {page.heroTitle || page.title}
          </h1>
          {page.heroSubtitle ? (
            <p className="mx-auto mt-5 max-w-2xl font-[family-name:var(--font-body)] text-[15.5px] leading-[1.78] text-[#F8F6EF]/82">
              {page.heroSubtitle}
            </p>
          ) : null}
        </div>
      </section>

      {/* Active Non-Expired Offers on /offers */}
      {isOffersPage ? (
        <section className="bg-[#F8F6EF] py-16 md:py-24">
          <div className="mx-auto max-w-[1280px] px-6 sm:px-8 lg:px-12">
            {offers.length > 0 ? (
              <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
                {offers.map((offer) => (
                  <article key={offer.id} className="flex flex-col border border-[#173D32]/14 bg-[#FFFFFF]">
                    {offer.featuredImage && isSafePublicUrl(offer.featuredImage) ? (
                      <img src={offer.featuredImage} alt={offer.title} referrerPolicy="no-referrer" className="h-52 w-full object-cover" />
                    ) : null}
                    <div className="flex flex-1 flex-col p-6">
                      {offer.badge ? (
                        <p className="text-[10.5px] font-semibold uppercase tracking-[0.2em] text-[#A88A36]">
                          {offer.badge}
                        </p>
                      ) : null}
                      <h2 className="mt-2 font-serif text-2xl text-[#10291F]">{offer.title}</h2>
                      <p className="mt-3 flex-1 text-sm leading-relaxed text-[#292B28]/78">
                        {offer.summary}
                      </p>
                      {offer.inclusions.length > 0 ? (
                        <ul className="mt-4 space-y-1.5 border-t border-[#173D32]/10 pt-3 text-xs text-[#292B28]/75">
                          {offer.inclusions.map((inc, idx) => (
                            <li key={idx}>· {inc}</li>
                          ))}
                        </ul>
                      ) : null}
                      {offer.validUntil ? (
                        <p className="mt-4 text-xs text-[#173D32]/70">
                          Valid until {offer.validUntil}
                        </p>
                      ) : null}
                      <button
                        type="button"
                        onClick={() => onNavigate(offer.ctaHref || '/book-your-stay')}
                        className="mt-5 inline-flex min-h-[42px] items-center justify-center gap-2 bg-[#173D32] px-5 py-2.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#FFFFFF] hover:bg-[#10291F]"
                      >
                        <span>{offer.ctaLabel || 'Enquire for Offer'}</span>
                        <ArrowRight className="h-3.5 w-3.5 text-[#DFC57B]" />
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            ) : (
              <div className="border border-[#173D32]/14 bg-[#FFFFFF] p-10 text-center">
                <p className="font-serif text-2xl text-[#10291F]">Seasonal Offers</p>
                <p className="mx-auto mt-3 max-w-xl text-sm text-[#292B28]/72">
                  No seasonal packages are currently active. Contact our reservations desk directly for bespoke family stays, honeymoon retreats, and celebration tariffs.
                </p>
              </div>
            )}
          </div>
        </section>
      ) : null}

      {/* Celebration Venues on /events */}
      {isEventsPage && celebrations.length > 0 ? (
        <section className="bg-[#F8F6EF] py-16 md:py-24">
          <div className="mx-auto max-w-[1280px] px-6 sm:px-8 lg:px-12">
            <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
              {celebrations.map((venue) => (
                <article key={venue.id} id={venue.slug} className="border border-[#173D32]/14 bg-[#FFFFFF]">
                  {venue.featuredImage && isSafePublicUrl(venue.featuredImage) ? (
                    <img src={venue.featuredImage} alt={venue.name} referrerPolicy="no-referrer" className="h-52 w-full object-cover" />
                  ) : null}
                  <div className="p-6">
                    <p className="text-[10.5px] font-semibold uppercase tracking-[0.2em] text-[#A88A36]">
                      {venue.eventType}
                    </p>
                    <h2 className="mt-2 font-serif text-2xl text-[#10291F]">{venue.name}</h2>
                    <p className="mt-2.5 text-sm leading-relaxed text-[#292B28]/78">
                      {venue.description || venue.tagline}
                    </p>
                    {venue.highlights.length > 0 ? (
                      <ul className="mt-4 space-y-1 border-t border-[#173D32]/10 pt-3 text-xs text-[#292B28]/75">
                        {venue.highlights.map((h, i) => (
                          <li key={i}>· {h}</li>
                        ))}
                      </ul>
                    ) : null}
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>
      ) : null}

      {/* Page Builder Sections */}
      {page.sections.map((section) => (
        <CmsSectionRenderer key={section.id} section={section} onNavigate={onNavigate} />
      ))}
    </main>
  );
};
