import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  ChevronDown,
  Facebook,
  Instagram,
  MapPin,
  Phone,
} from 'lucide-react';
import { BRAND_INFO, NAVIGATION_ITEMS, NavItem } from '../../data/navigation';
import { useCms } from '../../context/CmsContext';
import { useScrollHeader } from '../../hooks/useScrollHeader';
import { NavigationDropdown } from './NavigationDropdown';
import { MobileNavigation } from './MobileNavigation';

export interface HeaderProps {
  currentPath: string;
  currentHash: string;
  onNavigate: (href: string) => void;
}

export const Header: React.FC<HeaderProps> = ({
  currentPath,
  currentHash,
  onNavigate,
}) => {
  const { global: cmsGlobal, navigation: cmsNav } = useCms();
  const isScrolled = useScrollHeader({ enterThreshold: 40, exitThreshold: 14 });
  const [openDropdownId, setOpenDropdownId] = useState<string | null>(null);
  const [keyboardOpened, setKeyboardOpened] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const navItems = cmsNav.items.length > 0 ? cmsNav.items : NAVIGATION_ITEMS;
  const brandName = cmsGlobal.siteName || BRAND_INFO.name;
  const logoSrc = cmsGlobal.logoUrl || BRAND_INFO.logoSrc;
  const locationLabel = cmsGlobal.shortAddress ? 'Gobindpur, Dhanbad, Jharkhand' : BRAND_INFO.location;
  const phoneDisplay = cmsGlobal.phoneDisplay || BRAND_INFO.phoneDisplay;
  const phoneHref = cmsGlobal.phoneHref || BRAND_INFO.phoneHref;
  const bookingHref = cmsNav.ctaHref || BRAND_INFO.bookingHref;
  const bookingLabel = cmsNav.ctaLabel || 'RESERVE YOUR STAY';
  const instagramHref = cmsGlobal.instagramHref || BRAND_INFO.instagramHref;
  const facebookHref = cmsGlobal.facebookHref || BRAND_INFO.facebookHref;

  const headerRef = useRef<HTMLElement>(null);
  const closeTimeoutRef = useRef<number | null>(null);
  const triggerRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  const clearCloseTimer = useCallback(() => {
    if (closeTimeoutRef.current !== null) {
      window.clearTimeout(closeTimeoutRef.current);
      closeTimeoutRef.current = null;
    }
  }, []);

  const scheduleCloseDropdown = useCallback(() => {
    clearCloseTimer();
    closeTimeoutRef.current = window.setTimeout(() => {
      setOpenDropdownId(null);
      setKeyboardOpened(false);
    }, 160);
  }, [clearCloseTimer]);

  const openDropdown = useCallback(
    (id: string, viaKeyboard = false) => {
      clearCloseTimer();
      setOpenDropdownId(id);
      setKeyboardOpened(viaKeyboard);
    },
    [clearCloseTimer],
  );

  const closeDropdownImmediate = useCallback(
    (restoreFocusToId?: string) => {
      clearCloseTimer();
      setOpenDropdownId(null);
      setKeyboardOpened(false);
      if (restoreFocusToId) {
        triggerRefs.current[restoreFocusToId]?.focus();
      }
    },
    [clearCloseTimer],
  );

  useEffect(() => {
    return () => clearCloseTimer();
  }, [clearCloseTimer]);

  // Close dropdown when clicking outside header
  useEffect(() => {
    const handleOutsidePointer = (event: MouseEvent) => {
      if (
        openDropdownId &&
        headerRef.current &&
        !headerRef.current.contains(event.target as Node)
      ) {
        closeDropdownImmediate();
      }
    };

    document.addEventListener('mousedown', handleOutsidePointer);
    return () => document.removeEventListener('mousedown', handleOutsidePointer);
  }, [openDropdownId, closeDropdownImmediate]);

  // Close mobile menu when resizing into desktop viewport
  useEffect(() => {
    const mediaQuery = window.matchMedia('(min-width: 1024px)');
    const handleChange = (event: MediaQueryListEvent) => {
      if (event.matches) {
        setIsMobileMenuOpen(false);
      }
    };
    mediaQuery.addEventListener('change', handleChange);
    return () => mediaQuery.removeEventListener('change', handleChange);
  }, []);

  const handleLinkClick = (event: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    event.preventDefault();
    closeDropdownImmediate();
    onNavigate(href);
  };

  const handleDropdownTriggerKeyDown = (
    event: React.KeyboardEvent<HTMLButtonElement>,
    item: NavItem,
  ) => {
    if (event.key === 'ArrowDown' || event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      if (openDropdownId === item.id && event.key !== 'ArrowDown') {
        closeDropdownImmediate();
      } else {
        openDropdown(item.id, true);
      }
    } else if (event.key === 'Escape') {
      event.preventDefault();
      closeDropdownImmediate(item.id);
    }
  };

  const activeDropdownItem = navItems.find(
    (item) => item.id === openDropdownId && item.dropdown,
  );
  const isAnyDropdownOpen = Boolean(activeDropdownItem);
  const tabletNavItems = navItems.filter((item) => item.showOnTablet);

  return (
    <>
      {/* Subtle architectural veil beneath open dropdown panels */}
      <div
        aria-hidden="true"
        onClick={() => closeDropdownImmediate()}
        className={`fixed inset-0 z-30 hidden bg-[#10291F]/22 backdrop-blur-[1.5px] transition-opacity duration-300 md:block ${
          isAnyDropdownOpen
            ? 'pointer-events-auto opacity-100'
            : 'pointer-events-none opacity-0'
        }`}
      />

      <header
        ref={headerRef}
        className={`fixed left-0 right-0 top-0 z-40 transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
          isScrolled ? 'md:-translate-y-[34px]' : 'translate-y-0'
        }`}
      >
        {/* LAYER 1 — TOP UTILITY BAR (34px, Desktop & Tablet) */}
        {cmsNav.showUtilityBar ? (
        <div
          aria-label="Retreat location and concierge contact"
          className="hidden h-[34px] border-b border-[#A88A36]/25 bg-[#10291F] text-[#FFFFFF] md:block"
        >
          <div className="mx-auto flex h-full max-w-[1440px] items-center justify-between px-6 lg:px-8 xl:px-12">
            {/* Left: Location */}
            <div className="flex items-center gap-2 text-[10.5px] font-normal tracking-[0.11em] text-[#F8F6EF]/88">
              <MapPin
                className="h-3 w-3 shrink-0 text-[#C6AA58]"
                strokeWidth={1.65}
                aria-hidden="true"
              />
              <span className="whitespace-nowrap">{locationLabel}</span>
            </div>

            {/* Right: Direct Reservations Phone + Social Links */}
            <div className="flex items-center gap-5 text-[10.5px]">
              <a
                href={phoneHref}
                aria-label={`Call ${brandName} at ${phoneDisplay}`}
                className="group inline-flex items-center gap-2 text-[#F8F6EF]/92 transition-colors duration-200 hover:text-[#C6AA58] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A88A36]"
              >
                <Phone
                  className="h-3 w-3 shrink-0 text-[#C6AA58]"
                  strokeWidth={1.65}
                  aria-hidden="true"
                />
                <span className="hidden text-[9.5px] font-medium uppercase tracking-[0.18em] text-[#C6AA58]/95 sm:inline">
                  Call Us
                </span>
                <span className="hidden text-[#FFFFFF]/22 sm:inline" aria-hidden="true">
                  |
                </span>
                <span className="tabular-nums font-medium tracking-[0.06em] whitespace-nowrap">
                  {phoneDisplay}
                </span>
              </a>

              <span className="h-3 w-px bg-[#A88A36]/30" aria-hidden="true" />

              <div className="flex items-center gap-3.5">
                <a
                  href={instagramHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Sambodhi Retreat on Instagram"
                  className="inline-flex items-center justify-center text-[#C6AA58] transition-colors duration-200 hover:text-[#FFFFFF] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A88A36]"
                >
                  <Instagram className="h-3.5 w-3.5" strokeWidth={1.6} aria-hidden="true" />
                </a>
                <a
                  href={facebookHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Sambodhi Retreat on Facebook"
                  className="inline-flex items-center justify-center text-[#C6AA58] transition-colors duration-200 hover:text-[#FFFFFF] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A88A36]"
                >
                  <Facebook className="h-3.5 w-3.5" strokeWidth={1.6} aria-hidden="true" />
                </a>
              </div>
            </div>
          </div>
        </div>
        ) : null}

        {/* LAYER 2 — MAIN NAVIGATION BAR */}
        <div
          className={`relative border-b transition-[background-color,border-color,box-shadow] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
            isAnyDropdownOpen
              ? 'border-[#173D32]/12 bg-[#FFFFFF]'
              : isScrolled
                ? 'border-[#173D32]/12 bg-[#F8F6EF]/95 shadow-[0_12px_36px_-14px_rgba(16,41,31,0.10)] backdrop-blur-md'
                : 'border-[#173D32]/10 bg-[#FFFFFF]'
          }`}
        >
          <div
            className={`mx-auto flex max-w-[1440px] items-center justify-between gap-4 px-4 sm:px-6 lg:px-8 xl:px-12 transition-[height] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
              isScrolled ? 'h-[66px] md:h-[72px]' : 'h-[70px] md:h-[94px]'
            }`}
          >
            {/* LEFT — ORIGINAL SAMBODHI RETREAT LOGO */}
            <a
              href="/"
              onClick={(e) => handleLinkClick(e, '/')}
              aria-label={`${brandName} — Home`}
              className="flex shrink-0 items-center py-1 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#A88A36]"
            >
              <img
                src={logoSrc}
                alt={brandName}
                referrerPolicy="no-referrer"
                className={`w-auto max-w-[175px] object-contain mix-blend-multiply transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] origin-left ${
                  isScrolled
                    ? 'h-[54px] md:h-[64px]'
                    : 'h-[58px] md:h-[84px]'
                }`}
              />
            </a>

            {/* CENTER — DESKTOP FULL HORIZONTAL NAVIGATION (lg+) */}
            <nav
              aria-label="Primary navigation"
              className="hidden h-full items-center lg:flex"
            >
              <ul className="flex h-full items-center gap-4 xl:gap-6 2xl:gap-7">
                {navItems.map((item) => {
                  const isActive = currentPath === item.href;
                  const isDropdownOpen = openDropdownId === item.id;
                  const hasDropdown = Boolean(item.dropdown);

                  return (
                    <li
                      key={item.id}
                      onMouseEnter={() => {
                        if (hasDropdown) {
                          openDropdown(item.id, false);
                        } else {
                          scheduleCloseDropdown();
                        }
                      }}
                      onMouseLeave={() => {
                        if (hasDropdown) {
                          scheduleCloseDropdown();
                        }
                      }}
                      className="flex h-full items-center"
                    >
                      {hasDropdown ? (
                        <button
                          ref={(el) => {
                            triggerRefs.current[item.id] = el;
                          }}
                          type="button"
                          aria-expanded={isDropdownOpen}
                          aria-haspopup="true"
                          aria-controls={`dropdown-${item.id}`}
                          onClick={() => {
                            if (isDropdownOpen) {
                              closeDropdownImmediate();
                            } else {
                              openDropdown(item.id, false);
                            }
                          }}
                          onKeyDown={(e) => handleDropdownTriggerKeyDown(e, item)}
                          className={`group relative inline-flex h-full items-center gap-1.5 px-0.5 text-[10.5px] xl:text-[11px] font-medium uppercase tracking-[0.11em] xl:tracking-[0.16em] whitespace-nowrap shrink-0 transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-[-4px] focus-visible:outline-[#A88A36] ${
                            isActive || isDropdownOpen
                              ? 'text-[#173D32]'
                              : 'text-[#282B27]/88 hover:text-[#173D32]'
                          }`}
                        >
                          <span>{item.label}</span>
                          <ChevronDown
                            className={`h-2.5 w-2.5 transition-all duration-200 ease-out ${
                              isDropdownOpen
                                ? 'rotate-180 text-[#A88A36]'
                                : 'rotate-0 text-[#A88A36]/75 group-hover:text-[#A88A36]'
                            }`}
                            strokeWidth={2}
                            aria-hidden="true"
                          />
                          {/* Flush Architectural Bottom Gold Indicator */}
                          <span
                            aria-hidden="true"
                            className={`absolute bottom-0 left-0 right-0 h-[2px] origin-center bg-[#A88A36] transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                              isActive || isDropdownOpen
                                ? 'scale-x-100'
                                : 'scale-x-0 group-hover:scale-x-100'
                            }`}
                          />
                        </button>
                      ) : (
                        <a
                          href={item.href}
                          aria-current={isActive ? 'page' : undefined}
                          onClick={(e) => handleLinkClick(e, item.href)}
                          className={`group relative inline-flex h-full items-center px-0.5 text-[10.5px] xl:text-[11px] font-medium uppercase tracking-[0.11em] xl:tracking-[0.16em] whitespace-nowrap shrink-0 transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-[-4px] focus-visible:outline-[#A88A36] ${
                            isActive
                              ? 'text-[#173D32]'
                              : 'text-[#282B27]/88 hover:text-[#173D32]'
                          }`}
                        >
                          <span>{item.label}</span>
                          <span
                            aria-hidden="true"
                            className={`absolute bottom-0 left-0 right-0 h-[2px] origin-center bg-[#A88A36] transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                              isActive
                                ? 'scale-x-100'
                                : 'scale-x-0 group-hover:scale-x-100'
                            }`}
                          />
                        </a>
                      )}
                    </li>
                  );
                })}
              </ul>
            </nav>

            {/* CENTER — TABLET SIMPLIFIED NAVIGATION (md to lg) */}
            <nav
              aria-label="Tablet navigation"
              className="hidden h-full items-center md:flex lg:hidden"
            >
              <ul className="flex h-full items-center gap-5">
                {tabletNavItems.map((item) => {
                  const isActive = currentPath === item.href;
                  const isDropdownOpen = openDropdownId === item.id;
                  return (
                    <li
                      key={item.id}
                      onMouseEnter={() => {
                        if (item.dropdown) openDropdown(item.id, false);
                      }}
                      onMouseLeave={() => {
                        if (item.dropdown) scheduleCloseDropdown();
                      }}
                      className="flex h-full items-center"
                    >
                      <button
                        type="button"
                        aria-expanded={isDropdownOpen}
                        aria-haspopup="true"
                        aria-controls={`dropdown-${item.id}`}
                        onClick={() =>
                          isDropdownOpen
                            ? closeDropdownImmediate()
                            : openDropdown(item.id, false)
                        }
                        className={`group relative inline-flex h-full items-center gap-1 text-[11px] font-medium uppercase tracking-[0.13em] whitespace-nowrap shrink-0 transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-[-4px] focus-visible:outline-[#A88A36] ${
                          isActive || isDropdownOpen
                            ? 'text-[#173D32]'
                            : 'text-[#282B27]/88 hover:text-[#173D32]'
                        }`}
                      >
                        <span>{item.label}</span>
                        <ChevronDown
                          className={`h-2.5 w-2.5 text-[#A88A36] transition-transform duration-200 ${
                            isDropdownOpen ? 'rotate-180' : 'rotate-0'
                          }`}
                          strokeWidth={2}
                          aria-hidden="true"
                        />
                        <span
                          aria-hidden="true"
                          className={`absolute bottom-0 left-0 right-0 h-[2px] origin-center bg-[#A88A36] transition-transform duration-300 ${
                            isActive || isDropdownOpen
                              ? 'scale-x-100'
                              : 'scale-x-0 group-hover:scale-x-100'
                          }`}
                        />
                      </button>
                    </li>
                  );
                })}
              </ul>
            </nav>

            {/* RIGHT — CONVERSION CTA & CONCIERGE ACTIONS */}
            <div className="flex shrink-0 items-center gap-2.5 sm:gap-3.5">
              {/* Subtle vertical divider + Call Us quick action on wide / scrolled desktop */}
              <div
                className={`hidden items-center gap-3.5 ${
                  isScrolled ? 'xl:flex' : '2xl:flex'
                }`}
              >
                <span className="h-5 w-px bg-[#173D32]/14" aria-hidden="true" />
                <a
                  href={phoneHref}
                  aria-label={`Call Us at ${phoneDisplay}`}
                  title={`Call Us: ${phoneDisplay}`}
                  className="inline-flex items-center gap-1.5 text-[10.5px] font-medium uppercase tracking-[0.14em] text-[#173D32] transition-colors duration-200 hover:text-[#A88A36] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#A88A36]"
                >
                  <Phone
                    className="h-3.5 w-3.5 text-[#A88A36]"
                    strokeWidth={1.7}
                    aria-hidden="true"
                  />
                  <span className="whitespace-nowrap">CALL US</span>
                </a>
              </div>

              {/* Primary Booking CTA — Desktop & Tablet with Bespoke Curtain Hover */}
              <a
                href={bookingHref}
                onClick={(e) => handleLinkClick(e, bookingHref)}
                aria-current={currentPath === bookingHref ? 'page' : undefined}
                className="group relative hidden md:inline-flex items-center gap-2.5 overflow-hidden border border-[#A88A36] bg-[#A88A36] px-4 lg:px-5 xl:px-6 py-2.5 lg:py-3 text-[10.5px] xl:text-[11px] font-semibold uppercase tracking-[0.16em] text-[#10291F] whitespace-nowrap shrink-0 transition-colors duration-300 hover:border-[#173D32] hover:text-[#FFFFFF] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#173D32]"
              >
                <span
                  aria-hidden="true"
                  className="absolute inset-0 -translate-x-full bg-[#173D32] transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-x-0"
                />
                <span className="relative z-10">{bookingLabel}</span>
                <ArrowRight
                  className="relative z-10 h-3.5 w-3.5 transition-transform duration-300 ease-out group-hover:translate-x-1"
                  strokeWidth={1.85}
                  aria-hidden="true"
                />
              </a>

              {/* Mobile Direct Call Icon */}
              <a
                href={phoneHref}
                aria-label={`Call ${brandName} at ${phoneDisplay}`}
                className="inline-flex h-10 w-10 items-center justify-center border border-[#173D32]/15 text-[#173D32] transition-colors duration-200 hover:border-[#A88A36] hover:text-[#A88A36] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A88A36] md:hidden"
              >
                <Phone className="h-4 w-4 text-[#A88A36]" strokeWidth={1.7} aria-hidden="true" />
              </a>

              {/* Mobile Always-Visible Compact Reserve CTA */}
              <a
                href={bookingHref}
                onClick={(e) => handleLinkClick(e, bookingHref)}
                className="group inline-flex h-10 items-center gap-1.5 bg-[#A88A36] px-3.5 text-[10px] font-semibold uppercase tracking-[0.15em] text-[#10291F] whitespace-nowrap shrink-0 transition-colors duration-200 hover:bg-[#173D32] hover:text-[#FFFFFF] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#173D32] md:hidden"
              >
                <span>RESERVE</span>
                <ArrowRight
                  className="h-3 w-3 transition-transform duration-200 group-hover:translate-x-0.5"
                  strokeWidth={1.9}
                  aria-hidden="true"
                />
              </a>

              {/* Tablet & Mobile Architectural Menu Toggle */}
              <button
                type="button"
                aria-label="Open navigation menu"
                aria-expanded={isMobileMenuOpen}
                aria-controls="mobile-navigation-drawer"
                onClick={() => {
                  closeDropdownImmediate();
                  setIsMobileMenuOpen(true);
                }}
                className="group inline-flex h-10 w-10 flex-col items-center justify-center gap-[5px] border border-[#173D32]/15 text-[#173D32] transition-colors duration-200 hover:border-[#A88A36] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A88A36] lg:hidden"
              >
                <span
                  aria-hidden="true"
                  className="block h-[1.5px] w-4.5 bg-[#173D32] transition-colors duration-200 group-hover:bg-[#A88A36]"
                />
                <span
                  aria-hidden="true"
                  className="block h-[1.5px] w-3 self-end mr-[10px] bg-[#A88A36] transition-all duration-200 group-hover:w-4.5"
                />
              </button>
            </div>
          </div>

          {/* FULL-WIDTH EDITORIAL DROPDOWN CURTAINS */}
          {navItems.filter((item) => item.dropdown).map((item) => (
            <NavigationDropdown
              key={item.id}
              id={`dropdown-${item.id}`}
              label={item.label}
              config={item.dropdown!}
              isOpen={activeDropdownItem?.id === item.id}
              currentPath={currentPath}
              currentHash={currentHash}
              onNavigate={onNavigate}
              onClose={() => closeDropdownImmediate(keyboardOpened ? item.id : undefined)}
              onMouseEnter={clearCloseTimer}
              onMouseLeave={scheduleCloseDropdown}
              focusFirstOnOpen={keyboardOpened && activeDropdownItem?.id === item.id}
            />
          ))}
        </div>
      </header>

      {/* Static layout spacer matching exact initial header height to eliminate layout shifts */}
      <div className="h-[70px] md:h-[128px]" aria-hidden="true" />

      {/* FULL-SCREEN LUXURY MOBILE / TABLET DRAWER */}
      <MobileNavigation
        isOpen={isMobileMenuOpen}
        currentPath={currentPath}
        currentHash={currentHash}
        onNavigate={onNavigate}
        onClose={() => setIsMobileMenuOpen(false)}
      />
    </>
  );
};
