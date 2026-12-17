import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  ChevronDown,
  Facebook,
  Instagram,
  MapPin,
  Phone,
  X,
} from 'lucide-react';
import { BRAND_INFO, NAVIGATION_ITEMS } from '../../data/navigation';

export interface MobileNavigationProps {
  isOpen: boolean;
  currentPath: string;
  currentHash: string;
  onNavigate: (href: string) => void;
  onClose: () => void;
}

export const MobileNavigation: React.FC<MobileNavigationProps> = ({
  isOpen,
  currentPath,
  currentHash,
  onNavigate,
  onClose,
}) => {
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const focusTimer = window.setTimeout(() => {
      closeButtonRef.current?.focus();
    }, 60);

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.clearTimeout(focusTimer);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  const handleLinkClick = (event: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    event.preventDefault();
    onNavigate(href);
    onClose();
  };

  const toggleAccordion = (id: string) => {
    setExpandedId((prev) => (prev === id ? null : id));
  };

  return (
    <div
      id="mobile-navigation-drawer"
      role="dialog"
      aria-modal="true"
      aria-label="Sambodhi Retreat Navigation Menu"
      aria-hidden={!isOpen}
      className={`fixed inset-0 z-50 lg:hidden transition-[opacity,visibility] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
        isOpen ? 'visible opacity-100' : 'invisible pointer-events-none opacity-0'
      }`}
    >
      {/* Subtle backdrop scrim */}
      <div
        className="absolute inset-0 bg-[#10291F]/80 backdrop-blur-sm"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Full-screen Deep Forest Green Sanctuary Panel */}
      <div
        className={`relative ml-auto flex h-full w-full sm:max-w-[460px] flex-col bg-[#10291F] text-[#F8F6EF] transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
          isOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        {/* Top Drawer Bar */}
        <div className="flex items-center justify-between border-b border-[#A88A36]/30 px-6 py-4">
          <a
            href="/"
            tabIndex={isOpen ? 0 : -1}
            onClick={(e) => handleLinkClick(e, '/')}
            aria-label={`${BRAND_INFO.name} — Return to Home`}
            className="inline-flex items-center bg-[#F8F6EF] px-2.5 py-1 border border-[#A88A36]/45 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#A88A36]"
          >
            <img
              src={BRAND_INFO.logoSrc}
              alt={BRAND_INFO.name}
              referrerPolicy="no-referrer"
              className="h-[46px] w-auto object-contain mix-blend-multiply"
            />
          </a>

          <button
            ref={closeButtonRef}
            type="button"
            tabIndex={isOpen ? 0 : -1}
            onClick={onClose}
            aria-label="Close navigation menu"
            className="inline-flex h-11 w-11 items-center justify-center border border-[#A88A36]/35 text-[#F8F6EF] transition-colors duration-200 hover:border-[#A88A36] hover:text-[#C6AA58] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#A88A36]"
          >
            <X className="h-5 w-5" strokeWidth={1.5} aria-hidden="true" />
          </button>
        </div>

        {/* Scrollable Editorial Menu List */}
        <nav
          aria-label="Primary mobile navigation"
          className="flex-1 overflow-y-auto px-6 py-6"
        >
          <ul className="divide-y divide-[#A88A36]/22 border-b border-[#A88A36]/22">
            {NAVIGATION_ITEMS.map((item, index) => {
              const isParentActive = currentPath === item.href;
              const isExpanded = expandedId === item.id;
              const hasDropdown = Boolean(item.dropdown);
              const indexLabel = String(index + 1).padStart(2, '0');
              const displayLabel = item.label
                .toLowerCase()
                .replace(/\b\w/g, (char) => char.toUpperCase());

              return (
                <li key={item.id} className="py-1">
                  {hasDropdown && item.dropdown ? (
                    <div>
                      <button
                        type="button"
                        tabIndex={isOpen ? 0 : -1}
                        aria-expanded={isExpanded}
                        aria-controls={`mobile-accordion-${item.id}`}
                        onClick={() => toggleAccordion(item.id)}
                        className="flex min-h-[54px] w-full items-center justify-between gap-4 py-2 text-left transition-colors duration-200 hover:text-[#C6AA58] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A88A36]"
                      >
                        <span className="flex items-baseline gap-3.5">
                          <span className="tabular-nums text-[10.5px] font-medium tracking-[0.16em] text-[#A88A36]/80">
                            {indexLabel}
                          </span>
                          <span
                            className={`font-serif text-[23px] font-normal tracking-[0.02em] ${
                              isParentActive ? 'text-[#C6AA58]' : 'text-[#F8F6EF]'
                            }`}
                          >
                            {displayLabel}
                          </span>
                        </span>
                        <ChevronDown
                          className={`h-4 w-4 shrink-0 text-[#A88A36] transition-transform duration-300 ease-out ${
                            isExpanded ? 'rotate-180' : 'rotate-0'
                          }`}
                          strokeWidth={1.6}
                          aria-hidden="true"
                        />
                      </button>

                      {/* Smooth Accordion Content */}
                      <div
                        id={`mobile-accordion-${item.id}`}
                        className={`grid transition-[grid-template-rows,opacity] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                          isExpanded
                            ? 'grid-rows-[1fr] opacity-100'
                            : 'grid-rows-[0fr] opacity-0'
                        }`}
                      >
                        <div className="overflow-hidden">
                          <div className="pb-4 pl-7 pt-1">
                            <ul className="space-y-1 border-l border-[#A88A36]/30 pl-4">
                              {item.dropdown.items.map((subItem) => {
                                const isSubActive = `${currentPath}${currentHash}` === subItem.href;
                                return (
                                  <li key={subItem.href}>
                                    <a
                                      href={subItem.href}
                                      tabIndex={isOpen && isExpanded ? 0 : -1}
                                      onClick={(e) => handleLinkClick(e, subItem.href)}
                                      className={`flex min-h-[42px] items-center justify-between py-1.5 text-[14px] font-normal tracking-[0.02em] transition-colors duration-200 hover:text-[#C6AA58] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A88A36] ${
                                        isSubActive ? 'text-[#C6AA58]' : 'text-[#F8F6EF]/85'
                                      }`}
                                    >
                                      <span>{subItem.label}</span>
                                      <ArrowRight
                                        className="h-3.5 w-3.5 text-[#A88A36]/80"
                                        strokeWidth={1.5}
                                        aria-hidden="true"
                                      />
                                    </a>
                                  </li>
                                );
                              })}
                              <li className="pt-2">
                                <a
                                  href={item.dropdown.ctaHref}
                                  tabIndex={isOpen && isExpanded ? 0 : -1}
                                  onClick={(e) =>
                                    handleLinkClick(e, item.dropdown!.ctaHref)
                                  }
                                  className="inline-flex min-h-[38px] items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#C6AA58] transition-opacity duration-200 hover:opacity-85"
                                >
                                  <span>{item.dropdown.ctaLabel}</span>
                                  <ArrowRight
                                    className="h-3.5 w-3.5"
                                    strokeWidth={1.75}
                                    aria-hidden="true"
                                  />
                                </a>
                              </li>
                            </ul>
                          </div>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <a
                      href={item.href}
                      tabIndex={isOpen ? 0 : -1}
                      onClick={(e) => handleLinkClick(e, item.href)}
                      className={`flex min-h-[54px] items-center justify-between py-2 transition-colors duration-200 hover:text-[#C6AA58] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A88A36] ${
                        isParentActive ? 'text-[#C6AA58]' : 'text-[#F8F6EF]'
                      }`}
                    >
                      <span className="flex items-baseline gap-3.5">
                        <span className="tabular-nums text-[10.5px] font-medium tracking-[0.16em] text-[#A88A36]/80">
                          {indexLabel}
                        </span>
                        <span className="font-serif text-[23px] font-normal tracking-[0.02em]">
                          {displayLabel}
                        </span>
                      </span>
                    </a>
                  )}
                </li>
              );
            })}
          </ul>

          {/* Primary Conversion CTA */}
          <div className="mt-7 space-y-3">
            <a
              href={BRAND_INFO.bookingHref}
              tabIndex={isOpen ? 0 : -1}
              onClick={(e) => handleLinkClick(e, BRAND_INFO.bookingHref)}
              className="group flex min-h-[52px] w-full items-center justify-center gap-3 bg-[#A88A36] px-6 py-3.5 text-[12px] font-semibold uppercase tracking-[0.18em] text-[#10291F] transition-colors duration-200 hover:bg-[#C6AA58] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#F8F6EF]"
            >
              <span>RESERVE YOUR STAY</span>
              <ArrowRight
                className="h-4 w-4 transition-transform duration-200 ease-out group-hover:translate-x-1"
                strokeWidth={1.8}
                aria-hidden="true"
              />
            </a>

            <a
              href={BRAND_INFO.phoneHref}
              tabIndex={isOpen ? 0 : -1}
              className="flex min-h-[48px] w-full items-center justify-center gap-2.5 border border-[#A88A36]/40 px-6 py-3 text-[11.5px] font-medium uppercase tracking-[0.16em] text-[#F8F6EF] transition-colors duration-200 hover:border-[#A88A36] hover:text-[#C6AA58] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#A88A36]"
            >
              <Phone className="h-3.5 w-3.5 text-[#A88A36]" strokeWidth={1.75} aria-hidden="true" />
              <span>CALL US</span>
              <span className="text-[#A88A36]/55" aria-hidden="true">
                ·
              </span>
              <span className="tabular-nums tracking-[0.06em]">
                {BRAND_INFO.phoneDisplay}
              </span>
            </a>
          </div>
        </nav>

        {/* Bottom Sanctuary Address & Social Links */}
        <div className="border-t border-[#A88A36]/25 bg-[#0C2119] px-6 py-5">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-2 text-[12px] font-normal text-[#F8F6EF]/75">
              <MapPin
                className="h-3.5 w-3.5 shrink-0 text-[#A88A36]"
                strokeWidth={1.6}
                aria-hidden="true"
              />
              <span>{BRAND_INFO.location}</span>
            </div>

            <div className="flex items-center gap-3">
              <a
                href={BRAND_INFO.instagramHref}
                target="_blank"
                rel="noopener noreferrer"
                tabIndex={isOpen ? 0 : -1}
                aria-label="Sambodhi Retreat on Instagram"
                className="inline-flex h-10 w-10 items-center justify-center border border-[#A88A36]/25 text-[#C6AA58] transition-colors duration-200 hover:border-[#A88A36] hover:text-[#F8F6EF] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A88A36]"
              >
                <Instagram className="h-4 w-4" strokeWidth={1.6} aria-hidden="true" />
              </a>
              <a
                href={BRAND_INFO.facebookHref}
                target="_blank"
                rel="noopener noreferrer"
                tabIndex={isOpen ? 0 : -1}
                aria-label="Sambodhi Retreat on Facebook"
                className="inline-flex h-10 w-10 items-center justify-center border border-[#A88A36]/25 text-[#C6AA58] transition-colors duration-200 hover:border-[#A88A36] hover:text-[#F8F6EF] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A88A36]"
              >
                <Facebook className="h-4 w-4" strokeWidth={1.6} aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
