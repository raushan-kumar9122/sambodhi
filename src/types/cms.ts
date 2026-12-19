import { Timestamp } from 'firebase/firestore';
import { NavItem } from '../data/navigation';

export type AdminRole = 'SUPER_ADMIN' | 'ADMIN' | 'EDITOR' | 'BOOKING_MANAGER';

export type PermissionKey =
  | 'pages'
  | 'design'
  | 'media'
  | 'content'
  | 'accommodations'
  | 'bookings'
  | 'dining'
  | 'experiences'
  | 'gallery'
  | 'testimonials'
  | 'offers'
  | 'seo'
  | 'navigation'
  | 'users'
  | 'settings'
  | 'logs';

export type AdminPermissions = Record<PermissionKey, boolean>;

export interface AdminUserProfile {
  uid: string;
  userId?: string;
  email: string;
  displayName: string;
  role: AdminRole;
  active: boolean;
  permissions: AdminPermissions;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
  lastLoginAt?: Timestamp;
  notificationEmail?: string;
  securityAlertsEnabled?: boolean;
  sessionsInvalidatedAt?: Timestamp;
  knownDevices?: string[];
  userIdUpdatedAt?: Timestamp;
}

export interface AdminInviteRecord {
  id: string;
  userId?: string;
  email: string;
  displayName: string;
  role: AdminRole;
  permissions: AdminPermissions;
  active: boolean;
  invitedBy: string;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export type PageStatus = 'draft' | 'pending_review' | 'published' | 'archived';

export type SectionType =
  | 'hero'
  | 'text_image'
  | 'story_block'
  | 'gallery'
  | 'accommodations_showcase'
  | 'experiences_grid'
  | 'dining_section'
  | 'testimonials'
  | 'cta_banner'
  | 'faq_accordion'
  | 'location_map'
  | 'custom_content';

export interface PageSectionBlock {
  id: string;
  type: SectionType;
  visible: boolean;
  eyebrow: string;
  heading: string;
  subheading: string;
  body: string;
  ctaLabel: string;
  ctaHref: string;
  secondaryCtaLabel: string;
  secondaryCtaHref: string;
  imageUrl: string;
  imageAlt: string;
  backgroundTone: 'ivory' | 'white' | 'forest' | 'deep-green';
  alignment: 'left' | 'center' | 'split';
  items: { title: string; detail: string; image?: string }[];
}

export interface PageSeoConfig {
  metaTitle: string;
  metaDescription: string;
  ogImage: string;
  canonicalUrl: string;
  noIndex: boolean;
  keywords: string;
}

export interface CmsPageRecord {
  id: string;
  title: string;
  slug: string;
  status: PageStatus;
  template: string;
  excerpt: string;
  heroTitle: string;
  heroSubtitle: string;
  heroImage: string;
  sections: PageSectionBlock[];
  seo: PageSeoConfig;
  version: number;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
  updatedBy: string;
}

export interface CmsPageRevisionRecord {
  id: string;
  pageId: string;
  version: number;
  note: string;
  snapshot: Record<string, unknown>;
  createdAt?: Timestamp;
  createdBy: string;
}

export interface ThemeDesignSettings {
  presetName: string;
  colors: {
    primary: string;
    secondary: string;
    accentGold: string;
    backgroundIvory: string;
    surfaceWhite: string;
    textCharcoal: string;
    buttonBg: string;
    buttonText: string;
  };
  typography: {
    headingFont: string;
    bodyFont: string;
    navFont: string;
    baseFontSizePx: number;
    headingScale: number;
    letterSpacingEm: number;
    lineHeight: number;
  };
  buttons: {
    borderRadiusPx: number;
    paddingX: number;
    paddingY: number;
    style: 'solid' | 'outline' | 'curtain';
    uppercase: boolean;
  };
  layout: {
    maxContainerWidthPx: number;
    sectionSpacingPx: number;
    cardRadiusPx: number;
    cardShadow: 'none' | 'subtle' | 'elevated';
    footerDarkBg: string;
  };
}

export interface FooterLinkItem {
  label: string;
  href: string;
}

export interface FooterSettings {
  narrative: string;
  quickLinks: FooterLinkItem[];
  exploreLinks: FooterLinkItem[];
  policyLinks: FooterLinkItem[];
  copyrightText: string;
}

export interface NavigationSettings {
  items: NavItem[];
  ctaLabel: string;
  ctaHref: string;
  showUtilityBar: boolean;
}

export interface GlobalSiteSettings {
  siteName: string;
  tagline: string;
  logoUrl: string;
  faviconUrl: string;
  phoneDisplay: string;
  phoneHref: string;
  whatsappNumber: string;
  email: string;
  shortAddress: string;
  fullAddress: string;
  checkInTime: string;
  checkOutTime: string;
  instagramHref: string;
  facebookHref: string;
  youtubeHref: string;
  mapQuery: string;
  announcementEnabled: boolean;
  announcementText: string;
  maintenanceMode: boolean;
  maintenanceMessage: string;
}

export interface GlobalSeoSettings {
  siteTitleTemplate: string;
  defaultMetaTitle: string;
  defaultMetaDescription: string;
  defaultOgImage: string;
  canonicalBaseUrl: string;
  robotsTxt: string;
  googleAnalyticsId: string;
  structuredDataHotelName: string;
  structuredDataPriceRange: string;
}

export interface SiteMediaSlot {
  url: string;
  alt: string;
}

export interface SiteMediaSettings {
  homeHero: SiteMediaSlot;
  homeDiscover: SiteMediaSlot;
  homeDining: SiteMediaSlot;
  homeClosingCta: SiteMediaSlot;
  aboutHero: SiteMediaSlot;
  aboutStory: SiteMediaSlot;
  aboutHeritage: SiteMediaSlot;
  aboutVision: SiteMediaSlot;
  aboutMission: SiteMediaSlot;
  aboutArchitectureHero: SiteMediaSlot;
  aboutArchitectureSplit: SiteMediaSlot;
  aboutLandscapeMain: SiteMediaSlot;
  aboutLandscapePool: SiteMediaSlot;
  aboutClosing: SiteMediaSlot;
  overviewHero: SiteMediaSlot;
  overviewArrival: SiteMediaSlot;
  overviewGroundsMain: SiteMediaSlot;
  overviewGroundsArch: SiteMediaSlot;
  overviewGroundsCorner: SiteMediaSlot;
  overviewClosing: SiteMediaSlot;
}

export interface AccommodationRecord {
  id: string;
  name: string;
  slug: string;
  category: string;
  tagline: string;
  description: string;
  capacityNote: string;
  sizeNote: string;
  rateNote: string;
  highlights: string[];
  amenities: string[];
  featuredImage: string;
  galleryImages: string[];
  order: number;
  featured: boolean;
  status: 'draft' | 'published' | 'archived';
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
  updatedBy: string;
}

export interface DiningRecord {
  id: string;
  name: string;
  slug: string;
  venueType: string;
  tagline: string;
  description: string;
  hoursNote: string;
  highlights: string[];
  menuHighlights: string[];
  featuredImage: string;
  order: number;
  status: 'draft' | 'published' | 'archived';
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
  updatedBy: string;
}

export interface ExperienceRecord {
  id: string;
  name: string;
  slug: string;
  category: string;
  tagline: string;
  description: string;
  timingNote: string;
  highlights: string[];
  featuredImage: string;
  order: number;
  status: 'draft' | 'published' | 'archived';
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
  updatedBy: string;
}

export interface CelebrationVenueRecord {
  id: string;
  name: string;
  slug: string;
  eventType: string;
  tagline: string;
  description: string;
  settingNote: string;
  highlights: string[];
  featuredImage: string;
  order: number;
  status: 'draft' | 'published' | 'archived';
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
  updatedBy: string;
}

export interface GalleryRecord {
  id: string;
  title: string;
  mediaType: 'image' | 'video';
  category: string;
  url: string;
  thumbnailUrl: string;
  altText: string;
  caption: string;
  order: number;
  featured: boolean;
  status: 'draft' | 'published';
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
  updatedBy: string;
}

export interface TestimonialRecord {
  id: string;
  guestName: string;
  guestOrigin: string;
  stayContext: string;
  quote: string;
  rating: number;
  status: 'pending' | 'approved' | 'rejected';
  featured: boolean;
  order: number;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
  updatedBy: string;
}

export interface OfferRecord {
  id: string;
  title: string;
  slug: string;
  badge: string;
  summary: string;
  inclusions: string[];
  validFrom: string;
  validUntil: string;
  featuredImage: string;
  ctaLabel: string;
  ctaHref: string;
  order: number;
  status: 'draft' | 'published' | 'archived';
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
  updatedBy: string;
}

export interface MediaAssetRecord {
  id: string;
  name: string;
  folder: string;
  category: string;
  mimeType: string;
  sizeBytes: number;
  url: string;
  storagePath: string;
  altText: string;
  caption: string;
  visibility: 'public' | 'private';
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
  uploadedBy: string;
}

export type BookingEnquiryStatus =
  | 'new'
  | 'contacted'
  | 'confirmed'
  | 'cancelled'
  | 'archived';

export interface BookingEnquiryRecord {
  id: string;
  guestName: string;
  email: string;
  phone: string;
  enquiryType: 'stay' | 'wedding' | 'corporate' | 'dining' | 'general';
  roomPreference: string;
  checkIn: string;
  checkOut: string;
  adults: number;
  children: number;
  message: string;
  status: BookingEnquiryStatus;
  internalNotes: string;
  source: string;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
  updatedBy: string;
}

export interface ActivityLogRecord {
  id: string;
  actorUid: string;
  actorEmail: string;
  actorRole: string;
  action: string;
  module: string;
  targetId: string;
  summary: string;
  createdAt?: Timestamp;
}

export type SecurityEventType =
  | 'LOGIN_SUCCESS'
  | 'NEW_DEVICE_LOGIN'
  | 'FAILED_LOGIN'
  | 'USER_ID_CHANGED'
  | 'PASSWORD_CHANGED'
  | 'FORGOT_PASSWORD'
  | 'PASSWORD_RESET_SUCCESS'
  | 'ADMIN_ACCOUNT_CREATED'
  | 'SECURITY_SETTINGS_CHANGED'
  | 'SESSION_TERMINATED';

export type SecuritySeverity = 'info' | 'warning' | 'critical';

export interface AdminSessionRecord {
  id: string;
  uid: string;
  sessionId: string;
  deviceLabel: string;
  browser: string;
  os: string;
  ipAddress: string;
  userAgent: string;
  rememberMe: boolean;
  active: boolean;
  createdAt?: Timestamp;
  lastActiveAt?: Timestamp;
  revokedAt?: Timestamp;
}

export interface SecurityLogRecord {
  id: string;
  actorUid: string;
  actorEmail: string;
  actorUserId: string;
  actorRole: string;
  eventType: SecurityEventType;
  severity: SecuritySeverity;
  summary: string;
  ipAddress: string;
  deviceLabel: string;
  browser: string;
  createdAt?: Timestamp;
}

export interface AdminUserAliasRecord {
  uid: string;
  userId: string;
  isInternalId: boolean;
  loginHandle: string;
  updatedAt?: Timestamp;
}

export type AdminModuleId =
  | 'dashboard'
  | 'pages'
  | 'page-builder'
  | 'design-studio'
  | 'media'
  | 'content'
  | 'accommodation'
  | 'bookings'
  | 'dining'
  | 'experiences'
  | 'celebrations'
  | 'gallery'
  | 'testimonials'
  | 'offers'
  | 'seo'
  | 'navigation'
  | 'users'
  | 'settings'
  | 'account-security'
  | 'logs';
