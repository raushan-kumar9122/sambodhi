import React, { useEffect, useRef } from 'react';
import { ArrowRight, MapPin, Phone } from 'lucide-react';
import { BRAND_INFO, DropdownConfig } from '../../data/navigation';

export interface NavigationDropdownProps {
  id: string;
  label: string;
  config: DropdownConfig;
  isOpen: boolean;
  currentPath: string;
  currentHash: string;
  onNavigate: (href: string) => void;
  onClose: () => void;
  onMouseEnter: () => void;
  onMouseLeave: () => void;
  focusFirstOnOpen?: boolean;
}

export const NavigationDropdown: React.FC<NavigationDropdownProps> = ({
  id,
  label,
  config,
  isOpen,
  currentPath,
  currentHash,
  onNavigate,
  onClose,
  onMouseEnter,
  onMouseLeave,
  focusFirstOnOpen = false,
}) => {
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isOpen && focusFirstOnOpen && panelRef.current) {
      const firstLink = panelRef.current.querySelector<HTMLAnchorElement>(
        'a[data-dropdown-item="true"]',
      );
      firstLink?.focus();
    }
  }, [isOpen, focusFirstOnOpen]);

  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'Escape') {
      event.preventDefault();
      onClose();
      return;
    }

    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      const links = Array.from(
        panelRef.current?.querySelectorAll<HTMLAnchorElement>('a[data-dropdown-link="true"]') ?? [],
      );
      if (links.length === 0) return;

      const currentIndex = links.findIndex((el) => el === document.activeElement);
      event.preventDefault();

      if (event.key === 'ArrowDown') {
        const nextIndex = currentIndex < links.length - 1 ? currentIndex + 1 : 0;
        links[nextIndex]?.focus();
      } else {
        const prevIndex = currentIndex > 0 ? currentIndex - 1 : links.length - 1;
        links[prevIndex]?.focus();
      }
    }
  };

  const handleLinkClick = (event: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    event.preventDefault();
    onNavigate(href);
    onClose();
  };

  const useTwoColumnItems = config.items.length >= 4;

  return (
    <div
      id={id}
      ref={panelRef}
      role="region"
      aria-label={`${label} submenu`}
      aria-hidden={!isOpen}
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
      onKeyDown={handleKeyDown}
      className={`absolute left-0 right-0 top-full z-40 border-b border-[#173D32]/12 bg-[#FFFFFF] shadow-[0_28px_56px_-20px_rgba(16,41,31,0.14)] transition-[opacity,transform,visibility] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
        isOpen
          ? 'visible pointer-events-auto translate-y-0 opacity-100'
          : 'invisible pointer-events-none -translate-y-2 opacity-0'
      }`}
    >
      {/* Top Antique Gold Hairline Accent */}
      <div
        className="h-[1.5px] w-full bg-gradient-to-r from-transparent via-[#A88A36]/55 to-transparent"
        aria-hidden="true"
      />

      <div className="mx-auto max-w-[1440px] px-6 lg:px-8 xl:px-12">
        <div className="grid grid-cols-12">
          {/* Column 1: Editorial Sanctuary Narrative */}
          <div className="col-span-5 lg:col-span-4 flex flex-col justify-between border-r border-[#173D32]/10 bg-[#F8F6EF]/75 p-7 lg:p-10">
            <div>
              {config.previewImage ? (
                <div className="mb-6 aspect-[16/10] w-full overflow-hidden border border-[#173D32]/10 bg-[#173D32]/5">
                  <img
                    src={config.previewImage}
                    alt={config.previewImageAlt || config.heading}
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover"
                  />
                </div>
              ) : null}

              <p className="text-[10px] font-semibold uppercase tracking-[0.26em] text-[#A88A36]">
                {config.eyebrow}
              </p>

              <h3 className="mt-3 font-serif text-[23px] lg:text-[26px] font-normal leading-[1.22] text-[#10291F] [text-wrap:balance]">
                {config.heading}
              </h3>

              <div className="my-5 h-px w-12 bg-[#A88A36]/60" aria-hidden="true" />

              <p className="text-[13.5px] font-normal leading-[1.72] text-[#282B27]/78">
                {config.summary}
              </p>
            </div>

            <div className="mt-8 pt-6 border-t border-[#173D32]/10">
              <a
                href={config.ctaHref}
                data-dropdown-link="true"
                tabIndex={isOpen ? 0 : -1}
                onClick={(e) => handleLinkClick(e, config.ctaHref)}
                className="group/cta inline-flex items-center gap-2.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#173D32] transition-colors duration-200 hover:text-[#A88A36] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#A88A36]"
              >
                <span>{config.ctaLabel}</span>
                <ArrowRight
                  className="h-3.5 w-3.5 text-[#A88A36] transition-transform duration-200 ease-out group-hover/cta:translate-x-1.5"
                  strokeWidth={1.7}
                  aria-hidden="true"
                />
              </a>
            </div>
          </div>

          {/* Column 2: Curated Sub-Navigation Index */}
          <div className="col-span-7 lg:col-span-5 py-8 px-7 lg:py-10 lg:px-10">
            <p className="mb-5 text-[10px] font-medium uppercase tracking-[0.24em] text-[#282B27]/45">
              Curated Selection
            </p>
            <ul
              className={`grid gap-x-8 gap-y-1 ${
                useTwoColumnItems ? 'grid-cols-2' : 'grid-cols-1'
              }`}
            >
              {config.items.map((item, idx) => {
                const fullCurrent = `${currentPath}${currentHash}`;
                const isActive = fullCurrent === item.href;
                const indexNum = String(idx + 1).padStart(2, '0');

                return (
                  <li key={item.href}>
                    <a
                      href={item.href}
                      data-dropdown-item="true"
                      data-dropdown-link="true"
                      tabIndex={isOpen ? 0 : -1}
                      onClick={(e) => handleLinkClick(e, item.href)}
                      className={`group/item flex flex-col border-b border-[#173D32]/10 py-4 transition-colors duration-200 hover:border-[#A88A36] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#A88A36] ${
                        isActive ? 'border-[#A88A36]' : ''
                      }`}
                    >
                      <div className="flex items-baseline justify-between gap-3">
                        <div className="flex items-baseline gap-2.5">
                          <span className="tabular-nums text-[10px] font-medium tracking-[0.12em] text-[#A88A36]/80">
                            {indexNum}
                          </span>
                          <span
                            className={`font-serif text-[17px] lg:text-[17.5px] font-normal tracking-[0.01em] transition-colors duration-200 ${
                              isActive
                                ? 'text-[#173D32]'
                                : 'text-[#10291F] group-hover/item:text-[#173D32]'
                            }`}
                          >
                            {item.label}
                          </span>
                        </div>
                        <ArrowRight
                          className={`h-3.5 w-3.5 shrink-0 text-[#A88A36] transition-all duration-200 ease-out ${
                            isActive
                              ? 'translate-x-0 opacity-100'
                              : '-translate-x-2 opacity-0 group-hover/item:translate-x-0 group-hover/item:opacity-100'
                          }`}
                          strokeWidth={1.6}
                          aria-hidden="true"
                        />
                      </div>
                      <p className="mt-1.5 pl-6 text-[12.5px] font-normal leading-[1.58] text-[#282B27]/65 transition-colors duration-200 group-hover/item:text-[#282B27]/88">
                        {item.description}
                      </p>
                    </a>
                  </li>
                );
              })}
            </ul>
          </div>

          {/* Column 3: Private Reservations & Concierge Desk (Desktop lg+) */}
          <div className="hidden lg:col-span-3 lg:flex flex-col justify-between border-l border-[#173D32]/10 py-10 pl-9">
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-[#A88A36]">
                Reservations Desk
              </p>
              <p className="mt-3 font-serif text-[19px] font-normal leading-[1.35] text-[#10291F]">
                Personalised Stay Assistance
              </p>
              <p className="mt-2.5 text-[12.5px] leading-[1.68] text-[#282B27]/70">
                Speak directly with our retreat concierge for bespoke room preferences, private celebrations, and arrival arrangements.
              </p>

              <div className="mt-6 space-y-3 border-t border-[#173D32]/10 pt-5">
                <a
                  href={BRAND_INFO.phoneHref}
                  data-dropdown-link="true"
                  tabIndex={isOpen ? 0 : -1}
                  className="group/phone flex items-center gap-2.5 text-[12.5px] text-[#173D32] transition-colors duration-200 hover:text-[#A88A36] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#A88A36]"
                >
                  <Phone
                    className="h-3.5 w-3.5 shrink-0 text-[#A88A36]"
                    strokeWidth={1.7}
                    aria-hidden="true"
                  />
                  <span className="tabular-nums font-medium tracking-[0.04em]">
                    {BRAND_INFO.phoneDisplay}
                  </span>
                </a>

                <div className="flex items-start gap-2.5 text-[12px] text-[#282B27]/65">
                  <MapPin
                    className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#A88A36]"
                    strokeWidth={1.7}
                    aria-hidden="true"
                  />
                  <span>{BRAND_INFO.location}</span>
                </div>
              </div>
            </div>

            <div className="mt-7">
              <a
                href={BRAND_INFO.bookingHref}
                data-dropdown-link="true"
                tabIndex={isOpen ? 0 : -1}
                onClick={(e) => handleLinkClick(e, BRAND_INFO.bookingHref)}
                className="group/res inline-flex w-full items-center justify-between border border-[#173D32]/20 bg-[#F8F6EF] px-4 py-3 text-[10.5px] font-semibold uppercase tracking-[0.18em] text-[#10291F] transition-colors duration-200 hover:border-[#173D32] hover:bg-[#173D32] hover:text-[#FFFFFF] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#A88A36]"
              >
                <span>Reserve Your Stay</span>
                <ArrowRight
                  className="h-3.5 w-3.5 text-[#A88A36] transition-transform duration-200 group-hover/res:translate-x-1 group-hover/res:text-[#FFFFFF]"
                  strokeWidth={1.7}
                  aria-hidden="true"
                />
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
