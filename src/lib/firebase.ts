import { initializeApp, getApps, FirebaseApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider } from 'firebase/auth';
import { getFirestore, doc, getDocFromServer } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';
import firebaseConfig from '../../firebase-applet-config.json';

export const app: FirebaseApp =
  getApps().length > 0 ? getApps()[0] : initializeApp(firebaseConfig);

export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);
export const storage = getStorage(app);
export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

export const BOOTSTRAPPED_SUPER_ADMIN_EMAIL = 'roadydigital@gmail.com';

/**
 * Secondary Firebase App instance used exclusively by Super Admins when
 * provisioning Email/Password staff accounts without signing out the active session.
 */
export function getSecondaryAuth() {
  const existing = getApps().find((candidate) => candidate.name === 'staff-provisioner');
  const secondaryApp = existing ?? initializeApp(firebaseConfig, 'staff-provisioner');
  return getAuth(secondaryApp);
}

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null,
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

export function generateSafeDocId(prefix: string): string {
  const cleanPrefix = prefix
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .slice(0, 32);
  const rand = Math.random().toString(36).slice(2, 10);
  const ts = Date.now().toString(36);
  return `${cleanPrefix || 'item'}_${ts}_${rand}`;
}

export function emailToInviteId(email: string): string {
  return email.trim().toLowerCase().replace(/[^a-z0-9]/g, '_').slice(0, 120);
}

export function isSafePublicUrl(url: string): boolean {
  const trimmed = url.trim();
  if (!trimmed) return true;
  if (trimmed.startsWith('/')) return true;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

/**
 * Normalizes pasted image links for safe direct rendering in <img> tags.
 * Converts Google Drive view/share links into direct image URLs automatically.
 */
export function normalizeImageUrlInput(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return '';

  // Match https://drive.google.com/file/d/<ID>/view...
  const driveFileMatch = trimmed.match(
    /^https:\/\/drive\.google\.com\/file\/d\/([a-zA-Z0-9_-]+)/i,
  );
  if (driveFileMatch?.[1]) {
    return `https://lh3.googleusercontent.com/d/${driveFileMatch[1]}`;
  }

  // Match https://drive.google.com/open?id=<ID> or uc?id=<ID>
  const driveParamMatch = trimmed.match(
    /^https:\/\/drive\.google\.com\/(?:open|uc)\?.*[&?]id=([a-zA-Z0-9_-]+)/i,
  );
  if (driveParamMatch?.[1]) {
    return `https://lh3.googleusercontent.com/d/${driveParamMatch[1]}`;
  }

  return trimmed;
}

export const STAFF_ID_DOMAIN = 'staff.sambodhiretreat.internal';

export function sanitizeStaffUserId(raw: string): string {
  return raw
    .trim()
    .toUpperCase()
    .replace(/[^A-Z0-9_-]/g, '')
    .slice(0, 36);
}

export function generateStaffUserId(role: string): string {
  const prefixMap: Record<string, string> = {
    SUPER_ADMIN: 'SR-SA',
    ADMIN: 'SR-AD',
    EDITOR: 'SR-ED',
    BOOKING_MANAGER: 'SR-BM',
  };
  const prefix = prefixMap[role] ?? 'SR-ST';
  const arr = new Uint32Array(1);
  window.crypto.getRandomValues(arr);
  const code = String(1000 + (arr[0] % 9000));
  return `${prefix}-${code}`;
}

export function generateStrongPassword(length = 14): string {
  const upper = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
  const lower = 'abcdefghijkmnopqrstuvwxyz';
  const digits = '23456789';
  const symbols = '!@#$%^&*';
  const all = upper + lower + digits + symbols;

  const bytes = new Uint32Array(length);
  window.crypto.getRandomValues(bytes);

  const chars: string[] = [
    upper[bytes[0] % upper.length],
    lower[bytes[1] % lower.length],
    digits[bytes[2] % digits.length],
    symbols[bytes[3] % symbols.length],
  ];

  for (let i = 4; i < length; i++) {
    chars.push(all[bytes[i] % all.length]);
  }

  // Fisher-Yates shuffle with crypto randomness
  const shuffleBytes = new Uint32Array(chars.length);
  window.crypto.getRandomValues(shuffleBytes);
  for (let i = chars.length - 1; i > 0; i--) {
    const j = shuffleBytes[i] % (i + 1);
    const tmp = chars[i];
    chars[i] = chars[j];
    chars[j] = tmp;
  }

  return chars.join('');
}

export function resolveLoginIdentifierToEmail(identifier: string): string {
  const trimmed = identifier.trim();
  if (trimmed.includes('@')) {
    return trimmed.toLowerCase();
  }
  const cleanId = trimmed.toLowerCase().replace(/[^a-z0-9_-]/g, '');
  return `${cleanId}@${STAFF_ID_DOMAIN}`;
}

async function testConnection() {
  try {
    await getDocFromServer(doc(db, 'cmsSettings', 'global'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
    }
  }
}

void testConnection();
