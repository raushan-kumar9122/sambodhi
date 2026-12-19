import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  AccommodationRecord,
  CelebrationVenueRecord,
  CmsPageRecord,
  DiningRecord,
  ExperienceRecord,
  FooterSettings,
  GalleryRecord,
  GlobalSeoSettings,
  GlobalSiteSettings,
  NavigationSettings,
  OfferRecord,
  SiteMediaSettings,
  TestimonialRecord,
  ThemeDesignSettings,
} from '../types/cms';
import {
  DEFAULT_FOOTER_SETTINGS,
  DEFAULT_GLOBAL_SETTINGS,
  DEFAULT_NAVIGATION_SETTINGS,
  DEFAULT_SEO_SETTINGS,
  DEFAULT_SITE_MEDIA,
  DEFAULT_THEME_SETTINGS,
} from '../data/cmsDefaults';
import { fetchCollectionPublic, fetchPublishedSettings } from '../services/cmsService';

interface CmsContextValue {
  loading: boolean;
  theme: ThemeDesignSettings;
  navigation: NavigationSettings;
  footer: FooterSettings;
  global: GlobalSiteSettings;
  seo: GlobalSeoSettings;
  siteMedia: SiteMediaSettings;
  pages: CmsPageRecord[];
  accommodations: AccommodationRecord[];
  diningItems: DiningRecord[];
  experiences: ExperienceRecord[];
  celebrations: CelebrationVenueRecord[];
  gallery: GalleryRecord[];
  testimonials: TestimonialRecord[];
  offers: OfferRecord[];
  getPageBySlug: (slug: string) => CmsPageRecord | undefined;
  refreshCms: () => Promise<void>;
}

const CmsContext = createContext<CmsContextValue | null>(null);

const GOOGLE_FONT_MAP: Record<string, string> = {
  'Playfair Display': 'Playfair+Display:ital,wght@0,400;0,500;0,600;1,400',
  'Cormorant Garamond': 'Cormorant+Garamond:ital,wght@0,400;0,500;0,600;1,400',
  'Lora': 'Lora:ital,wght@0,400;0,500;0,600;1,400',
  'Libre Baskerville': 'Libre+Baskerville:ital,wght@0,400;0,700;1,400',
  'Inter': 'Inter:wght@300;400;500;600',
  'Manrope': 'Manrope:wght@400;500;600;700',
  'DM Sans': 'DM+Sans:wght@400;500;600',
  'Plus Jakarta Sans': 'Plus+Jakarta+Sans:wght@400;500;600',
};

function applyThemeVariables(theme: ThemeDesignSettings) {
  const root = document.documentElement;
  root.style.setProperty('--color-forest', theme.colors.primary);
  root.style.setProperty('--color-deep-green', theme.colors.secondary);
  root.style.setProperty('--color-gold', theme.colors.accentGold);
  root.style.setProperty('--color-ivory', theme.colors.backgroundIvory);
  root.style.setProperty('--color-soft-white', theme.colors.surfaceWhite);
  root.style.setProperty('--color-charcoal', theme.colors.textCharcoal);
  root.style.setProperty('--cms-btn-bg', theme.colors.buttonBg);
  root.style.setProperty('--cms-btn-text', theme.colors.buttonText);
  root.style.setProperty('--cms-btn-radius', `${theme.buttons.borderRadiusPx}px`);
  root.style.setProperty('--cms-card-radius', `${theme.layout.cardRadiusPx}px`);
  root.style.setProperty('--cms-max-width', `${theme.layout.maxContainerWidthPx}px`);
  root.style.setProperty('--cms-section-space', `${theme.layout.sectionSpacingPx}px`);

  root.style.setProperty(
    '--font-serif',
    `"${theme.typography.headingFont}", Georgia, Cambria, "Times New Roman", serif`,
  );
  root.style.setProperty(
    '--font-body',
    `"${theme.typography.bodyFont}", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif`,
  );
  root.style.setProperty(
    '--font-sans',
    `"${theme.typography.navFont}", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif`,
  );

  // Dynamically load any non-default Google Fonts selected in Design Studio
  const families = [
    theme.typography.headingFont,
    theme.typography.bodyFont,
    theme.typography.navFont,
  ]
    .map((f) => GOOGLE_FONT_MAP[f])
    .filter(Boolean);

  if (families.length > 0) {
    const unique = Array.from(new Set(families));
    const linkId = 'sambodhi-dynamic-fonts';
    let linkEl = document.getElementById(linkId) as HTMLLinkElement | null;
    const href = `https://fonts.googleapis.com/css2?${unique.map((f) => `family=${f}`).join('&')}&display=swap`;
    if (!linkEl) {
      linkEl = document.createElement('link');
      linkEl.id = linkId;
      linkEl.rel = 'stylesheet';
      document.head.appendChild(linkEl);
    }
    if (linkEl.href !== href) {
      linkEl.href = href;
    }
  }
}

export const CmsProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [loading, setLoading] = useState(true);
  const [theme, setTheme] = useState<ThemeDesignSettings>(DEFAULT_THEME_SETTINGS);
  const [navigation, setNavigation] = useState<NavigationSettings>(DEFAULT_NAVIGATION_SETTINGS);
  const [footer, setFooter] = useState<FooterSettings>(DEFAULT_FOOTER_SETTINGS);
  const [global, setGlobal] = useState<GlobalSiteSettings>(DEFAULT_GLOBAL_SETTINGS);
  const [seo, setSeo] = useState<GlobalSeoSettings>(DEFAULT_SEO_SETTINGS);
  const [siteMedia, setSiteMedia] = useState<SiteMediaSettings>(DEFAULT_SITE_MEDIA);
  const [pages, setPages] = useState<CmsPageRecord[]>([]);
  const [accommodations, setAccommodations] = useState<AccommodationRecord[]>([]);
  const [diningItems, setDiningItems] = useState<DiningRecord[]>([]);
  const [experiences, setExperiences] = useState<ExperienceRecord[]>([]);
  const [celebrations, setCelebrations] = useState<CelebrationVenueRecord[]>([]);
  const [gallery, setGallery] = useState<GalleryRecord[]>([]);
  const [testimonials, setTestimonials] = useState<TestimonialRecord[]>([]);
  const [offers, setOffers] = useState<OfferRecord[]>([]);

  const refreshCms = useCallback(async () => {
    setLoading(true);
    try {
      const [
        publishedSettings,
        pubPages,
        pubAcc,
        pubDining,
        pubExp,
        pubCel,
        pubGallery,
        approvedTest,
        pubOffers,
      ] = await Promise.all([
        fetchPublishedSettings(),
        fetchCollectionPublic<CmsPageRecord>('cmsPages', 'status', 'published', 60),
        fetchCollectionPublic<AccommodationRecord>('accommodations', 'status', 'published', 50),
        fetchCollectionPublic<DiningRecord>('diningItems', 'status', 'published', 50),
        fetchCollectionPublic<ExperienceRecord>('experiences', 'status', 'published', 50),
        fetchCollectionPublic<CelebrationVenueRecord>('celebrationVenues', 'status', 'published', 50),
        fetchCollectionPublic<GalleryRecord>('galleryItems', 'status', 'published', 120),
        fetchCollectionPublic<TestimonialRecord>('testimonials', 'status', 'approved', 50),
        fetchCollectionPublic<OfferRecord>('offers', 'status', 'published', 50),
      ]);

      if (publishedSettings.theme) {
        setTheme({
          ...DEFAULT_THEME_SETTINGS,
          ...publishedSettings.theme,
          colors: { ...DEFAULT_THEME_SETTINGS.colors, ...publishedSettings.theme.colors },
          typography: { ...DEFAULT_THEME_SETTINGS.typography, ...publishedSettings.theme.typography },
          buttons: { ...DEFAULT_THEME_SETTINGS.buttons, ...publishedSettings.theme.buttons },
          layout: { ...DEFAULT_THEME_SETTINGS.layout, ...publishedSettings.theme.layout },
        });
      }
      if (publishedSettings.navigation) {
        setNavigation({ ...DEFAULT_NAVIGATION_SETTINGS, ...publishedSettings.navigation });
      }
      if (publishedSettings.footer) {
        setFooter({ ...DEFAULT_FOOTER_SETTINGS, ...publishedSettings.footer });
      }
      if (publishedSettings.global) {
        setGlobal({ ...DEFAULT_GLOBAL_SETTINGS, ...publishedSettings.global });
      }
      if (publishedSettings.seo) {
        setSeo({ ...DEFAULT_SEO_SETTINGS, ...publishedSettings.seo });
      }
      if (publishedSettings.site_media) {
        setSiteMedia({ ...DEFAULT_SITE_MEDIA, ...publishedSettings.site_media });
      }

      setPages(pubPages);
      setAccommodations(pubAcc.sort((a, b) => a.order - b.order));
      setDiningItems(pubDining.sort((a, b) => a.order - b.order));
      setExperiences(pubExp.sort((a, b) => a.order - b.order));
      setCelebrations(pubCel.sort((a, b) => a.order - b.order));
      setGallery(pubGallery.sort((a, b) => a.order - b.order));
      setTestimonials(approvedTest.sort((a, b) => a.order - b.order));

      // Automatically hide expired offers on the public website
      const todayIso = new Date().toISOString().slice(0, 10);
      const activeOffers = pubOffers
        .filter((o) => !o.validUntil || o.validUntil >= todayIso)
        .sort((a, b) => a.order - b.order);
      setOffers(activeOffers);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refreshCms();
  }, [refreshCms]);

  useEffect(() => {
    applyThemeVariables(theme);
  }, [theme]);

  // Inject Resort JSON-LD Structured Data safely via textContent
  useEffect(() => {
    const scriptId = 'sambodhi-jsonld';
    let scriptEl = document.getElementById(scriptId) as HTMLScriptElement | null;
    if (!scriptEl) {
      scriptEl = document.createElement('script');
      scriptEl.id = scriptId;
      scriptEl.type = 'application/ld+json';
      document.head.appendChild(scriptEl);
    }
    const structuredData = {
      '@context': 'https://schema.org',
      '@type': 'Resort',
      name: seo.structuredDataHotelName || global.siteName,
      description: seo.defaultMetaDescription,
      telephone: global.phoneDisplay,
      url: seo.canonicalBaseUrl,
      address: {
        '@type': 'PostalAddress',
        streetAddress: global.shortAddress,
        addressLocality: 'Gobindpur, Dhanbad',
        addressRegion: 'Jharkhand',
        postalCode: '826008',
        addressCountry: 'IN',
      },
    };
    scriptEl.textContent = JSON.stringify(structuredData);
  }, [seo, global]);

  const getPageBySlug = useCallback(
    (slug: string) => pages.find((p) => p.slug === slug),
    [pages],
  );

  const value = useMemo<CmsContextValue>(
    () => ({
      loading,
      theme,
      navigation,
      footer,
      global,
      seo,
      siteMedia,
      pages,
      accommodations,
      diningItems,
      experiences,
      celebrations,
      gallery,
      testimonials,
      offers,
      getPageBySlug,
      refreshCms,
    }),
    [
      loading,
      theme,
      navigation,
      footer,
      global,
      seo,
      siteMedia,
      pages,
      accommodations,
      diningItems,
      experiences,
      celebrations,
      gallery,
      testimonials,
      offers,
      getPageBySlug,
      refreshCms,
    ],
  );

  return <CmsContext.Provider value={value}>{children}</CmsContext.Provider>;
};

export function useCms(): CmsContextValue {
  const ctx = useContext(CmsContext);
  if (!ctx) throw new Error('useCms must be used inside CmsProvider');
  return ctx;
}
