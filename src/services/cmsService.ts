import {
  collection,
  deleteDoc,
  doc,
  getCountFromServer,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL, deleteObject } from 'firebase/storage';
import {
  auth,
  db,
  emailToInviteId,
  generateSafeDocId,
  handleFirestoreError,
  isSafePublicUrl,
  OperationType,
  storage,
} from '../lib/firebase';
import {
  AccommodationRecord,
  ActivityLogRecord,
  AdminInviteRecord,
  AdminPermissions,
  AdminRole,
  AdminUserProfile,
  BookingEnquiryRecord,
  BookingEnquiryStatus,
  CelebrationVenueRecord,
  CmsPageRecord,
  CmsPageRevisionRecord,
  DiningRecord,
  ExperienceRecord,
  FooterSettings,
  GalleryRecord,
  GlobalSeoSettings,
  GlobalSiteSettings,
  MediaAssetRecord,
  NavigationSettings,
  OfferRecord,
  SiteMediaSettings,
  TestimonialRecord,
  ThemeDesignSettings,
} from '../types/cms';
import {
  buildInitialCmsPagesSeed,
  DEFAULT_FOOTER_SETTINGS,
  DEFAULT_GLOBAL_SETTINGS,
  DEFAULT_NAVIGATION_SETTINGS,
  DEFAULT_SEO_SETTINGS,
  DEFAULT_SITE_MEDIA,
  DEFAULT_THEME_SETTINGS,
  INITIAL_ACCOMMODATIONS_SEED,
  INITIAL_CELEBRATIONS_SEED,
  INITIAL_DINING_SEED,
  INITIAL_EXPERIENCES_SEED,
  INITIAL_GALLERY_SEED,
} from '../data/cmsDefaults';

export type SettingDocId =
  | 'theme'
  | 'theme_draft'
  | 'navigation'
  | 'navigation_draft'
  | 'footer'
  | 'footer_draft'
  | 'global'
  | 'global_draft'
  | 'seo'
  | 'seo_draft'
  | 'site_media'
  | 'site_media_draft';

export async function logAdminActivity(params: {
  actorRole: string;
  action: string;
  module: string;
  targetId?: string;
  summary: string;
}): Promise<void> {
  const user = auth.currentUser;
  if (!user || !user.email) return;
  const logId = generateSafeDocId('log');
  const path = `activityLogs/${logId}`;
  try {
    await setDoc(doc(db, 'activityLogs', logId), {
      actorUid: user.uid,
      actorEmail: user.email,
      actorRole: params.actorRole.slice(0, 40),
      action: params.action.slice(0, 80),
      module: params.module.slice(0, 80),
      targetId: (params.targetId ?? '').slice(0, 160),
      summary: params.summary.slice(0, 500),
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    console.warn('Activity log write skipped:', error);
  }
}

// =========================================================================
// SETTINGS (THEME, NAVIGATION, FOOTER, GLOBAL, SEO)
// =========================================================================
export async function fetchPublishedSettings(): Promise<{
  theme?: ThemeDesignSettings;
  navigation?: NavigationSettings;
  footer?: FooterSettings;
  global?: GlobalSiteSettings;
  seo?: GlobalSeoSettings;
  site_media?: SiteMediaSettings;
}> {
  const path = 'cmsSettings';
  try {
    const q = query(
      collection(db, path),
      where('visibility', '==', 'published'),
      limit(25),
    );
    const snap = await getDocs(q);
    const result: Record<string, unknown> = {};
    snap.forEach((docSnap) => {
      const data = docSnap.data();
      if (data.settingKey && data.payload) {
        result[data.settingKey as string] = data.payload;
      }
    });
    return result as {
      theme?: ThemeDesignSettings;
      navigation?: NavigationSettings;
      footer?: FooterSettings;
      global?: GlobalSiteSettings;
      seo?: GlobalSeoSettings;
      site_media?: SiteMediaSettings;
    };
  } catch (error) {
    console.warn('Using verified default CMS settings:', error);
    return {};
  }
}

export async function fetchSettingDocAdmin<T>(docId: SettingDocId): Promise<T | null> {
  const path = `cmsSettings/${docId}`;
  try {
    const snap = await getDoc(doc(db, 'cmsSettings', docId));
    if (!snap.exists()) return null;
    const data = snap.data();
    return (data?.payload ?? null) as T | null;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function saveSettingDoc<T extends object>(
  docId: SettingDocId,
  settingKey: string,
  visibility: 'published' | 'draft',
  payload: T,
  actorRole: string,
): Promise<void> {
  const uid = auth.currentUser?.uid;
  if (!uid) throw new Error('Authentication required.');
  const path = `cmsSettings/${docId}`;
  try {
    const refDoc = doc(db, 'cmsSettings', docId);
    const existing = await getDoc(refDoc);
    if (existing.exists()) {
      await updateDoc(refDoc, {
        visibility,
        payload,
        updatedAt: serverTimestamp(),
        updatedBy: uid,
      });
    } else {
      await setDoc(refDoc, {
        settingKey,
        visibility,
        payload,
        updatedAt: serverTimestamp(),
        updatedBy: uid,
      });
    }
    await logAdminActivity({
      actorRole,
      action: visibility === 'published' ? 'PUBLISH_SETTINGS' : 'SAVE_DRAFT_SETTINGS',
      module: settingKey,
      targetId: docId,
      summary: `${visibility === 'published' ? 'Published' : 'Saved draft'} ${settingKey} settings.`,
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

// =========================================================================
// GENERIC COLLECTION FETCHERS (PUBLIC VS ADMIN)
// =========================================================================
export async function fetchCollectionPublic<T>(
  colName: string,
  statusField: 'status' | 'visibility' = 'status',
  statusValue = 'published',
  maxLimit = 100,
): Promise<T[]> {
  try {
    const q = query(
      collection(db, colName),
      where(statusField, '==', statusValue),
      limit(maxLimit),
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...d.data() }) as T);
  } catch (error) {
    console.warn(`Public fallback for ${colName}:`, error);
    return [];
  }
}

export async function fetchCollectionAdmin<T>(
  colName: string,
  maxLimit = 150,
): Promise<T[]> {
  try {
    const q = query(collection(db, colName), limit(maxLimit));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...d.data() }) as T);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, colName);
  }
}

// =========================================================================
// PAGES & VERSION HISTORY
// =========================================================================
export async function saveCmsPage(
  pageId: string | null,
  data: Omit<CmsPageRecord, 'id' | 'createdAt' | 'updatedAt' | 'updatedBy'>,
  actorRole: string,
  revisionNote = 'Saved page update',
): Promise<string> {
  const uid = auth.currentUser?.uid;
  if (!uid) throw new Error('Authentication required.');
  if (!isSafePublicUrl(data.heroImage)) {
    throw new Error('Hero image URL must use https:// or a relative / path.');
  }
  const id = pageId && pageId.trim() ? pageId.trim() : generateSafeDocId(data.slug || data.title);
  const path = `cmsPages/${id}`;
  try {
    const pageRef = doc(db, 'cmsPages', id);
    const existing = await getDoc(pageRef);
    const nextVersion = existing.exists() ? Number(existing.data().version || 1) + 1 : 1;

    if (existing.exists()) {
      await updateDoc(pageRef, {
        title: data.title.trim(),
        slug: data.slug.trim().startsWith('/') ? data.slug.trim() : `/${data.slug.trim()}`,
        status: data.status,
        template: data.template,
        excerpt: data.excerpt,
        heroTitle: data.heroTitle,
        heroSubtitle: data.heroSubtitle,
        heroImage: data.heroImage,
        sections: data.sections,
        seo: data.seo,
        version: nextVersion,
        updatedAt: serverTimestamp(),
        updatedBy: uid,
      });
    } else {
      await setDoc(pageRef, {
        title: data.title.trim(),
        slug: data.slug.trim().startsWith('/') ? data.slug.trim() : `/${data.slug.trim()}`,
        status: data.status,
        template: data.template,
        excerpt: data.excerpt,
        heroTitle: data.heroTitle,
        heroSubtitle: data.heroSubtitle,
        heroImage: data.heroImage,
        sections: data.sections,
        seo: data.seo,
        version: 1,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
        updatedBy: uid,
      });
    }

    // Store immutable revision snapshot
    const revId = generateSafeDocId(`rev_v${nextVersion}`);
    await setDoc(doc(db, 'cmsPages', id, 'revisions', revId), {
      pageId: id,
      version: nextVersion,
      note: revisionNote.slice(0, 300),
      snapshot: {
        title: data.title,
        slug: data.slug,
        status: data.status,
        template: data.template,
        excerpt: data.excerpt,
        heroTitle: data.heroTitle,
        heroSubtitle: data.heroSubtitle,
        heroImage: data.heroImage,
        sections: data.sections,
        seo: data.seo,
      },
      createdAt: serverTimestamp(),
      createdBy: uid,
    });

    await logAdminActivity({
      actorRole,
      action: existing.exists() ? 'UPDATE_PAGE' : 'CREATE_PAGE',
      module: 'pages',
      targetId: id,
      summary: `${existing.exists() ? 'Updated' : 'Created'} page "${data.title}" (v${nextVersion}, ${data.status}).`,
    });

    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function fetchPageRevisions(pageId: string): Promise<CmsPageRevisionRecord[]> {
  const path = `cmsPages/${pageId}/revisions`;
  try {
    const q = query(
      collection(db, 'cmsPages', pageId, 'revisions'),
      orderBy('version', 'desc'),
      limit(25),
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...d.data() }) as CmsPageRevisionRecord);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function deleteCmsDocument(
  colName: string,
  docId: string,
  label: string,
  actorRole: string,
): Promise<void> {
  const path = `${colName}/${docId}`;
  try {
    await deleteDoc(doc(db, colName, docId));
    await logAdminActivity({
      actorRole,
      action: 'DELETE_ITEM',
      module: colName,
      targetId: docId,
      summary: `Deleted ${label} (${docId}).`,
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// =========================================================================
// ENTITY SAVE HELPERS (ACCOMMODATION, DINING, EXPERIENCES, CELEBRATIONS, GALLERY, TESTIMONIALS, OFFERS)
// =========================================================================
export async function saveEntityRecord<T extends Record<string, unknown>>(
  colName: string,
  docId: string | null,
  payload: T,
  actorRole: string,
  label: string,
): Promise<string> {
  const uid = auth.currentUser?.uid;
  if (!uid) throw new Error('Authentication required.');
  const id = docId && docId.trim() ? docId.trim() : generateSafeDocId(colName);
  const path = `${colName}/${id}`;
  try {
    const refDoc = doc(db, colName, id);
    const existing = await getDoc(refDoc);
    if (existing.exists()) {
      await updateDoc(refDoc, {
        ...payload,
        updatedAt: serverTimestamp(),
        updatedBy: uid,
      });
    } else {
      await setDoc(refDoc, {
        ...payload,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
        updatedBy: uid,
      });
    }
    await logAdminActivity({
      actorRole,
      action: existing.exists() ? 'UPDATE_ITEM' : 'CREATE_ITEM',
      module: colName,
      targetId: id,
      summary: `${existing.exists() ? 'Updated' : 'Created'} ${label}.`,
    });
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

// =========================================================================
// BOOKING ENQUIRIES (PUBLIC CREATE + ADMIN MANAGEMENT)
// =========================================================================
export async function submitPublicBookingEnquiry(input: {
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
  source: string;
}): Promise<string> {
  const id = generateSafeDocId('enq');
  const path = `bookingEnquiries/${id}`;
  try {
    await setDoc(doc(db, 'bookingEnquiries', id), {
      guestName: input.guestName.trim().slice(0, 120),
      email: input.email.trim().slice(0, 200),
      phone: input.phone.trim().slice(0, 32),
      enquiryType: input.enquiryType,
      roomPreference: input.roomPreference.trim().slice(0, 120),
      checkIn: input.checkIn.trim().slice(0, 20),
      checkOut: input.checkOut.trim().slice(0, 20),
      adults: Math.max(0, Math.min(500, Number(input.adults) || 0)),
      children: Math.max(0, Math.min(500, Number(input.children) || 0)),
      message: input.message.trim().slice(0, 2000),
      status: 'new',
      internalNotes: '',
      source: input.source.trim().slice(0, 80) || 'website',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
      updatedBy: 'public-guest',
    });
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateBookingEnquiryStatus(
  enquiryId: string,
  status: BookingEnquiryStatus,
  internalNotes: string,
  actorRole: string,
): Promise<void> {
  const uid = auth.currentUser?.uid;
  if (!uid) throw new Error('Authentication required.');
  const path = `bookingEnquiries/${enquiryId}`;
  try {
    await updateDoc(doc(db, 'bookingEnquiries', enquiryId), {
      status,
      internalNotes: internalNotes.slice(0, 2000),
      updatedAt: serverTimestamp(),
      updatedBy: uid,
    });
    await logAdminActivity({
      actorRole,
      action: 'UPDATE_BOOKING',
      module: 'bookingEnquiries',
      targetId: enquiryId,
      summary: `Updated booking enquiry ${enquiryId} status to "${status}".`,
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

// =========================================================================
// MEDIA LIBRARY (FIREBASE STORAGE UPLOAD + CATALOG METADATA)
// =========================================================================
const ALLOWED_UPLOAD_MIME_TYPES = new Set([
  'image/jpeg',
  'image/jpg',
  'image/pjpeg',
  'image/png',
  'image/webp',
  'image/gif',
  'image/avif',
  'image/svg+xml',
  'video/mp4',
  'video/webm',
]);

function resolveUploadMimeType(file: File): string {
  const raw = (file.type || '').toLowerCase().trim();
  if (raw === 'image/jpg' || raw === 'image/pjpeg') return 'image/jpeg';
  if (ALLOWED_UPLOAD_MIME_TYPES.has(raw)) return raw;

  const lowerName = file.name.toLowerCase();
  if (lowerName.endsWith('.jpg') || lowerName.endsWith('.jpeg')) return 'image/jpeg';
  if (lowerName.endsWith('.png')) return 'image/png';
  if (lowerName.endsWith('.webp')) return 'image/webp';
  if (lowerName.endsWith('.gif')) return 'image/gif';
  if (lowerName.endsWith('.avif')) return 'image/avif';
  if (lowerName.endsWith('.svg')) return 'image/svg+xml';
  if (lowerName.endsWith('.mp4')) return 'video/mp4';
  if (lowerName.endsWith('.webm')) return 'video/webm';
  return raw;
}

export async function uploadMediaFileToLibrary(params: {
  file: File;
  folder: string;
  category: string;
  altText: string;
  caption: string;
  actorRole: string;
}): Promise<MediaAssetRecord> {
  const uid = auth.currentUser?.uid;
  if (!uid) throw new Error('Authentication required. Please sign in again.');

  const resolvedMime = resolveUploadMimeType(params.file);
  if (!ALLOWED_UPLOAD_MIME_TYPES.has(resolvedMime)) {
    throw new Error(
      'Unsupported file format. Please upload JPG, PNG, WebP, GIF, AVIF, SVG, MP4, or WebM files.',
    );
  }
  const maxBytes = 25 * 1024 * 1024;
  if (params.file.size > maxBytes) {
    throw new Error('File exceeds the 25MB upload limit.');
  }

  const assetId = generateSafeDocId('media');
  const cleanName = params.file.name.replace(/[^a-zA-Z0-9._-]/g, '_').slice(0, 120);
  const safeFolder = (params.folder || 'General').replace(/[^a-zA-Z0-9_-]/g, '_');
  const storagePath = `sambodhi_media/${safeFolder}/${assetId}_${cleanName}`;
  const storageRef = ref(storage, storagePath);

  let downloadUrl = '';
  try {
    await uploadBytes(storageRef, params.file, { contentType: resolvedMime });
    downloadUrl = await getDownloadURL(storageRef);
  } catch (storageErr) {
    const code =
      typeof storageErr === 'object' && storageErr !== null && 'code' in storageErr
        ? String((storageErr as { code?: unknown }).code)
        : '';
    if (code.includes('unauthorized') || code.includes('permission')) {
      throw new Error(
        'Firebase Storage upload permission denied. Check Firebase Storage Rules for "sambodhi_media/" or paste an https:// image link.',
      );
    }
    throw new Error(
      storageErr instanceof Error
        ? `Photo upload failed (${storageErr.message}). Please try again or paste an https:// image link.`
        : 'Photo upload failed. Please try again.',
    );
  }

  const path = `mediaAssets/${assetId}`;
  const docData = {
    name: cleanName,
    folder: params.folder.slice(0, 80) || 'General',
    category: params.category.slice(0, 80) || 'General',
    mimeType: resolvedMime.slice(0, 80),
    sizeBytes: params.file.size,
    url: downloadUrl,
    storagePath,
    altText: (params.altText || cleanName).slice(0, 240),
    caption: params.caption.slice(0, 500),
    visibility: 'public' as const,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
    uploadedBy: uid,
  };

  try {
    await setDoc(doc(db, 'mediaAssets', assetId), docData);
    await logAdminActivity({
      actorRole: params.actorRole,
      action: 'UPLOAD_MEDIA',
      module: 'mediaAssets',
      targetId: assetId,
      summary: `Uploaded media "${cleanName}" to folder "${docData.folder}".`,
    });
    return {
      id: assetId,
      ...docData,
      createdAt: undefined,
      updatedAt: undefined,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function registerMediaUrlAsset(params: {
  name: string;
  folder: string;
  category: string;
  mimeType: string;
  url: string;
  altText: string;
  caption: string;
  actorRole: string;
}): Promise<string> {
  const uid = auth.currentUser?.uid;
  if (!uid) throw new Error('Authentication required.');
  if (!isSafePublicUrl(params.url) || !params.url.trim()) {
    throw new Error('Media URL must start with https:// or /');
  }
  const assetId = generateSafeDocId('media');
  const path = `mediaAssets/${assetId}`;
  try {
    await setDoc(doc(db, 'mediaAssets', assetId), {
      name: params.name.trim().slice(0, 160),
      folder: params.folder.trim().slice(0, 80) || 'General',
      category: params.category.trim().slice(0, 80) || 'General',
      mimeType: params.mimeType.trim().slice(0, 80) || 'image/jpeg',
      sizeBytes: 0,
      url: params.url.trim().slice(0, 1000),
      storagePath: '',
      altText: params.altText.trim().slice(0, 240),
      caption: params.caption.trim().slice(0, 500),
      visibility: 'public',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
      uploadedBy: uid,
    });
    await logAdminActivity({
      actorRole: params.actorRole,
      action: 'ADD_MEDIA_URL',
      module: 'mediaAssets',
      targetId: assetId,
      summary: `Added external/verified media "${params.name}".`,
    });
    return assetId;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function deleteMediaAssetRecord(
  asset: MediaAssetRecord,
  actorRole: string,
): Promise<void> {
  if (asset.storagePath) {
    try {
      await deleteObject(ref(storage, asset.storagePath));
    } catch (err) {
      console.warn('Storage object already removed or unavailable:', err);
    }
  }
  await deleteCmsDocument('mediaAssets', asset.id, asset.name, actorRole);
}

// =========================================================================
// ADMIN USER & INVITE MANAGEMENT (SUPER ADMIN)
// =========================================================================
export async function saveAdminInvite(params: {
  email: string;
  userId?: string;
  displayName: string;
  role: AdminRole;
  permissions: AdminPermissions;
  active: boolean;
  actorRole: string;
}): Promise<string> {
  const uid = auth.currentUser?.uid;
  if (!uid) throw new Error('Authentication required.');
  const normalizedEmail = params.email.trim().toLowerCase();
  const cleanUserId = (params.userId ?? '').trim().slice(0, 64);
  const inviteId = emailToInviteId(normalizedEmail);
  const path = `adminInvites/${inviteId}`;
  try {
    const inviteRef = doc(db, 'adminInvites', inviteId);
    const existing = await getDoc(inviteRef);
    if (existing.exists()) {
      await updateDoc(inviteRef, {
        ...(cleanUserId ? { userId: cleanUserId } : {}),
        displayName: params.displayName.trim().slice(0, 120),
        role: params.role,
        permissions: params.permissions,
        active: params.active,
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(inviteRef, {
        ...(cleanUserId ? { userId: cleanUserId } : {}),
        email: normalizedEmail,
        displayName: params.displayName.trim().slice(0, 120),
        role: params.role,
        permissions: params.permissions,
        active: params.active,
        invitedBy: uid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    await logAdminActivity({
      actorRole: params.actorRole,
      action: 'INVITE_ADMIN',
      module: 'users',
      targetId: inviteId,
      summary: `Authorized staff invitation for ${normalizedEmail} as ${params.role}.`,
    });
    return inviteId;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function createProvisionedAdminUserDoc(params: {
  uid: string;
  userId: string;
  email: string;
  displayName: string;
  role: AdminRole;
  permissions: AdminPermissions;
  actorRole: string;
}): Promise<void> {
  const actorUid = auth.currentUser?.uid;
  if (!actorUid) throw new Error('Authentication required.');
  const cleanUserId = params.userId.trim().slice(0, 64);
  const normalizedEmail = params.email.trim().toLowerCase().slice(0, 200);
  const path = `adminUsers/${params.uid}`;
  try {
    await setDoc(doc(db, 'adminUsers', params.uid), {
      uid: params.uid,
      ...(cleanUserId ? { userId: cleanUserId } : {}),
      email: normalizedEmail,
      displayName: params.displayName.trim().slice(0, 120),
      role: params.role,
      active: true,
      permissions: params.permissions,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    await logAdminActivity({
      actorRole: params.actorRole,
      action: 'CREATE_STAFF_ACCOUNT',
      module: 'users',
      targetId: params.uid,
      summary: `Created staff login account "${params.displayName.trim()}" (${cleanUserId || normalizedEmail}) as ${params.role}.`,
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateAdminUserAccount(
  targetUid: string,
  updates: {
    displayName: string;
    role: AdminRole;
    active: boolean;
    permissions: AdminPermissions;
  },
  actorRole: string,
): Promise<void> {
  const path = `adminUsers/${targetUid}`;
  try {
    await updateDoc(doc(db, 'adminUsers', targetUid), {
      displayName: updates.displayName.trim().slice(0, 120),
      role: updates.role,
      active: updates.active,
      permissions: updates.permissions,
      updatedAt: serverTimestamp(),
    });
    await logAdminActivity({
      actorRole,
      action: 'UPDATE_ADMIN_USER',
      module: 'users',
      targetId: targetUid,
      summary: `Updated staff account ${updates.displayName} (${updates.role}, active: ${updates.active}).`,
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

// =========================================================================
// DASHBOARD REAL KPI COUNTS & ANALYTICS
// =========================================================================
export async function fetchDashboardKpis(): Promise<{
  totalPages: number;
  publishedPages: number;
  totalAccommodations: number;
  totalEnquiries: number;
  newEnquiries: number;
  confirmedEnquiries: number;
  totalMedia: number;
  totalTestimonials: number;
  totalOffers: number;
  recentLogs: ActivityLogRecord[];
  latestEnquiries: BookingEnquiryRecord[];
}> {
  try {
    const [
      pagesCount,
      pubPagesCount,
      accCount,
      enqCount,
      newEnqCount,
      confEnqCount,
      mediaCount,
      testCount,
      offersCount,
    ] = await Promise.all([
      getCountFromServer(collection(db, 'cmsPages')).catch(() => null),
      getCountFromServer(query(collection(db, 'cmsPages'), where('status', '==', 'published'))).catch(() => null),
      getCountFromServer(collection(db, 'accommodations')).catch(() => null),
      getCountFromServer(collection(db, 'bookingEnquiries')).catch(() => null),
      getCountFromServer(query(collection(db, 'bookingEnquiries'), where('status', '==', 'new'))).catch(() => null),
      getCountFromServer(query(collection(db, 'bookingEnquiries'), where('status', '==', 'confirmed'))).catch(() => null),
      getCountFromServer(collection(db, 'mediaAssets')).catch(() => null),
      getCountFromServer(collection(db, 'testimonials')).catch(() => null),
      getCountFromServer(collection(db, 'offers')).catch(() => null),
    ]);

    let recentLogs: ActivityLogRecord[] = [];
    try {
      const logsSnap = await getDocs(
        query(collection(db, 'activityLogs'), orderBy('createdAt', 'desc'), limit(15)),
      );
      recentLogs = logsSnap.docs.map((d) => ({ id: d.id, ...d.data() }) as ActivityLogRecord);
    } catch {
      recentLogs = [];
    }

    let latestEnquiries: BookingEnquiryRecord[] = [];
    try {
      const enqSnap = await getDocs(
        query(collection(db, 'bookingEnquiries'), orderBy('createdAt', 'desc'), limit(30)),
      );
      latestEnquiries = enqSnap.docs.map((d) => ({ id: d.id, ...d.data() }) as BookingEnquiryRecord);
    } catch {
      latestEnquiries = [];
    }

    return {
      totalPages: pagesCount?.data().count ?? 0,
      publishedPages: pubPagesCount?.data().count ?? 0,
      totalAccommodations: accCount?.data().count ?? 0,
      totalEnquiries: enqCount?.data().count ?? 0,
      newEnquiries: newEnqCount?.data().count ?? 0,
      confirmedEnquiries: confEnqCount?.data().count ?? 0,
      totalMedia: mediaCount?.data().count ?? 0,
      totalTestimonials: testCount?.data().count ?? 0,
      totalOffers: offersCount?.data().count ?? 0,
      recentLogs,
      latestEnquiries,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, 'dashboard');
  }
}

// =========================================================================
// EXPLICIT ONE-TIME SUPER ADMIN CMS INITIALIZATION (NEVER AUTO-RUN)
// =========================================================================
export async function initializeDefaultCmsDatabase(actorRole: string): Promise<void> {
  const uid = auth.currentUser?.uid;
  if (!uid) throw new Error('Authentication required.');

  try {
    const batch = writeBatch(db);

    const settingPairs: { id: SettingDocId; key: string; payload: object }[] = [
      { id: 'theme', key: 'theme', payload: DEFAULT_THEME_SETTINGS },
      { id: 'navigation', key: 'navigation', payload: DEFAULT_NAVIGATION_SETTINGS },
      { id: 'footer', key: 'footer', payload: DEFAULT_FOOTER_SETTINGS },
      { id: 'global', key: 'global', payload: DEFAULT_GLOBAL_SETTINGS },
      { id: 'seo', key: 'seo', payload: DEFAULT_SEO_SETTINGS },
      { id: 'site_media', key: 'site_media', payload: DEFAULT_SITE_MEDIA },
    ];

    for (const s of settingPairs) {
      batch.set(doc(db, 'cmsSettings', s.id), {
        settingKey: s.key,
        visibility: 'published',
        payload: s.payload,
        updatedAt: serverTimestamp(),
        updatedBy: uid,
      });
    }

    for (const page of buildInitialCmsPagesSeed()) {
      batch.set(doc(db, 'cmsPages', page.id), {
        ...page.data,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
        updatedBy: uid,
      });
    }

    for (const acc of INITIAL_ACCOMMODATIONS_SEED) {
      const id = acc.slug.replace(/[^a-z0-9_-]/g, '_');
      batch.set(doc(db, 'accommodations', id), {
        ...acc,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
        updatedBy: uid,
      });
    }

    for (const din of INITIAL_DINING_SEED) {
      const id = din.slug.replace(/[^a-z0-9_-]/g, '_');
      batch.set(doc(db, 'diningItems', id), {
        ...din,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
        updatedBy: uid,
      });
    }

    for (const exp of INITIAL_EXPERIENCES_SEED) {
      const id = exp.slug.replace(/[^a-z0-9_-]/g, '_');
      batch.set(doc(db, 'experiences', id), {
        ...exp,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
        updatedBy: uid,
      });
    }

    for (const cel of INITIAL_CELEBRATIONS_SEED) {
      const id = cel.slug.replace(/[^a-z0-9_-]/g, '_');
      batch.set(doc(db, 'celebrationVenues', id), {
        ...cel,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
        updatedBy: uid,
      });
    }

    for (const gal of INITIAL_GALLERY_SEED) {
      const id = generateSafeDocId('gal');
      batch.set(doc(db, 'galleryItems', id), {
        ...gal,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
        updatedBy: uid,
      });
    }

    await batch.commit();

    await logAdminActivity({
      actorRole,
      action: 'INITIALIZE_CMS',
      module: 'settings',
      targetId: 'default_seed',
      summary: 'Initialized default Sambodhi Retreat pages, accommodations, dining, experiences, gallery, and global settings in Firestore.',
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'cms_initialize');
  }
}

// =========================================================================
// BACKUP EXPORT & CSV HELPERS
// =========================================================================
export async function exportFullCmsBackupJson(): Promise<string> {
  const [
    settings,
    pages,
    accommodations,
    diningItems,
    experiences,
    celebrationVenues,
    galleryItems,
    testimonials,
    offers,
    mediaAssets,
  ] = await Promise.all([
    fetchCollectionAdmin('cmsSettings', 20),
    fetchCollectionAdmin<CmsPageRecord>('cmsPages', 100),
    fetchCollectionAdmin<AccommodationRecord>('accommodations', 100),
    fetchCollectionAdmin<DiningRecord>('diningItems', 100),
    fetchCollectionAdmin<ExperienceRecord>('experiences', 100),
    fetchCollectionAdmin<CelebrationVenueRecord>('celebrationVenues', 100),
    fetchCollectionAdmin<GalleryRecord>('galleryItems', 200),
    fetchCollectionAdmin<TestimonialRecord>('testimonials', 200),
    fetchCollectionAdmin<OfferRecord>('offers', 100),
    fetchCollectionAdmin<MediaAssetRecord>('mediaAssets', 200),
  ]);

  return JSON.stringify(
    {
      exportedAt: new Date().toISOString(),
      site: 'Sambodhi Retreat',
      collections: {
        cmsSettings: settings,
        cmsPages: pages,
        accommodations,
        diningItems,
        experiences,
        celebrationVenues,
        galleryItems,
        testimonials,
        offers,
        mediaAssets,
      },
    },
    null,
    2,
  );
}

export function exportEnquiriesToCsv(enquiries: BookingEnquiryRecord[]): string {
  const headers = [
    'ID',
    'Guest Name',
    'Email',
    'Phone',
    'Enquiry Type',
    'Room Preference',
    'Check-In',
    'Check-Out',
    'Adults',
    'Children',
    'Status',
    'Source',
    'Message',
    'Internal Notes',
    'Created At',
  ];
  const escapeCsv = (val: unknown) => {
    const str = String(val ?? '').replace(/"/g, '""');
    return `"${str}"`;
  };
  const rows = enquiries.map((e) => [
    e.id,
    e.guestName,
    e.email,
    e.phone,
    e.enquiryType,
    e.roomPreference,
    e.checkIn,
    e.checkOut,
    e.adults,
    e.children,
    e.status,
    e.source,
    e.message,
    e.internalNotes,
    e.createdAt ? e.createdAt.toDate().toISOString() : '',
  ]);
  return [headers.map(escapeCsv).join(','), ...rows.map((r) => r.map(escapeCsv).join(','))].join('\n');
}

export function downloadTextFile(filename: string, content: string, mimeType: string) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
