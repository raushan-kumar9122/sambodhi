import {
  collection,
  deleteDoc,
  doc,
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
import {
  auth,
  db,
  generateSafeDocId,
  handleFirestoreError,
  OperationType,
  resolveLoginIdentifierToEmail,
  STAFF_ID_DOMAIN,
} from '../lib/firebase';
import {
  AdminSessionRecord,
  AdminUserAliasRecord,
  SecurityEventType,
  SecurityLogRecord,
  SecuritySeverity,
} from '../types/cms';

export interface ServerSessionInfo {
  ipAddress: string;
  deviceLabel: string;
  browser: string;
  os: string;
  deviceFingerprint: string;
  serverTime: string;
}

export interface EmailConfigStatus {
  configured: boolean;
  missingVars: string[];
  placeholderDetected: boolean;
  senderEmail: string | null;
  defaultRecipientMasked: string | null;
}

export interface LoginStatusResponse {
  locked: boolean;
  retryAfterSeconds: number;
  remainingAttempts: number;
}

export interface FailedLoginResponse {
  locked: boolean;
  attempts: number;
  remainingAttempts: number;
  retryAfterSeconds: number;
  alertEmailSent: boolean;
}

export interface EmailNotifyResult {
  sent: boolean;
  configured: boolean;
  error?: string;
  reason?: string;
}

export interface PasswordStrengthResult {
  score: number; // 0..5
  label: 'Weak' | 'Fair' | 'Good' | 'Strong' | 'Very Strong';
  valid: boolean;
  checks: { id: string; label: string; passed: boolean }[];
}

export function evaluatePasswordStrength(password: string): PasswordStrengthResult {
  const checks = [
    { id: 'length', label: 'At least 12 characters', passed: password.length >= 12 },
    { id: 'upper', label: 'Contains an uppercase letter (A–Z)', passed: /[A-Z]/.test(password) },
    { id: 'lower', label: 'Contains a lowercase letter (a–z)', passed: /[a-z]/.test(password) },
    { id: 'digit', label: 'Contains a number (0–9)', passed: /[0-9]/.test(password) },
    { id: 'symbol', label: 'Contains a special symbol (!@#$...)', passed: /[^A-Za-z0-9]/.test(password) },
  ];

  const score = checks.reduce((acc, c) => acc + (c.passed ? 1 : 0), 0);
  const label: PasswordStrengthResult['label'] =
    score <= 1 ? 'Weak' : score === 2 ? 'Fair' : score === 3 ? 'Good' : score === 4 ? 'Strong' : 'Very Strong';

  return {
    score,
    label,
    valid: checks.every((c) => c.passed),
    checks,
  };
}

export function normalizeAliasKey(rawUserId: string): string {
  return rawUserId
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9_-]/g, '')
    .slice(0, 64);
}

async function getAuthHeaders(): Promise<Record<string, string>> {
  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  const user = auth.currentUser;
  if (user) {
    const token = await user.getIdToken();
    headers.Authorization = `Bearer ${token}`;
  }
  return headers;
}

function getFallbackSessionInfo(): ServerSessionInfo {
  const ua = typeof navigator !== 'undefined' ? navigator.userAgent : '';
  let os = 'Unknown OS';
  if (/Windows NT/i.test(ua)) os = 'Windows';
  else if (/Mac OS X|Macintosh/i.test(ua)) os = 'macOS';
  else if (/Android/i.test(ua)) os = 'Android';
  else if (/iPhone|iPad|iPod/i.test(ua)) os = 'iOS';
  else if (/Linux/i.test(ua)) os = 'Linux';

  let browser = 'Browser';
  if (/Edg\//i.test(ua)) browser = 'Microsoft Edge';
  else if (/Chrome\//i.test(ua)) browser = 'Google Chrome';
  else if (/Firefox\//i.test(ua)) browser = 'Mozilla Firefox';
  else if (/Safari\//i.test(ua)) browser = 'Apple Safari';

  const isMobile = /Mobile|Android|iPhone/i.test(ua);
  return {
    ipAddress: 'Unavailable',
    deviceLabel: `${isMobile ? 'Mobile' : 'Desktop'} (${os})`,
    browser,
    os,
    deviceFingerprint: `local_${os.toLowerCase()}_${browser.toLowerCase().replace(/\s+/g, '_')}`,
    serverTime: new Date().toISOString(),
  };
}

export async function fetchSessionInfo(): Promise<ServerSessionInfo> {
  try {
    const res = await fetch('/api/security/session-info', {
      method: 'GET',
      credentials: 'include',
    });
    if (!res.ok) return getFallbackSessionInfo();
    return (await res.json()) as ServerSessionInfo;
  } catch {
    return getFallbackSessionInfo();
  }
}

export async function fetchEmailConfigStatus(): Promise<EmailConfigStatus> {
  try {
    const headers = await getAuthHeaders();
    const res = await fetch('/api/security/email-status', {
      method: 'GET',
      headers,
      credentials: 'include',
    });
    if (!res.ok) {
      return {
        configured: false,
        missingVars: ['RESEND_API_KEY', 'ADMIN_NOTIFICATION_EMAIL', 'EMAIL_FROM'],
        placeholderDetected: false,
        senderEmail: null,
        defaultRecipientMasked: null,
      };
    }
    return (await res.json()) as EmailConfigStatus;
  } catch {
    return {
      configured: false,
      missingVars: ['RESEND_API_KEY', 'ADMIN_NOTIFICATION_EMAIL', 'EMAIL_FROM'],
      placeholderDetected: false,
      senderEmail: null,
      defaultRecipientMasked: null,
    };
  }
}

export async function checkLoginStatus(identifier: string): Promise<LoginStatusResponse> {
  try {
    const res = await fetch('/api/security/login-status', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ identifier }),
    });
    if (!res.ok) {
      return { locked: false, retryAfterSeconds: 0, remainingAttempts: 5 };
    }
    return (await res.json()) as LoginStatusResponse;
  } catch {
    return { locked: false, retryAfterSeconds: 0, remainingAttempts: 5 };
  }
}

export async function reportFailedLogin(identifier: string): Promise<FailedLoginResponse> {
  try {
    const res = await fetch('/api/security/failed-login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ identifier }),
    });
    if (!res.ok) {
      return {
        locked: res.status === 429,
        attempts: 0,
        remainingAttempts: res.status === 429 ? 0 : 5,
        retryAfterSeconds: res.status === 429 ? 60 : 0,
        alertEmailSent: false,
      };
    }
    return (await res.json()) as FailedLoginResponse;
  } catch {
    return {
      locked: false,
      attempts: 0,
      remainingAttempts: 5,
      retryAfterSeconds: 0,
      alertEmailSent: false,
    };
  }
}

export async function clearLoginFailures(identifier: string): Promise<void> {
  try {
    const headers = await getAuthHeaders();
    await fetch('/api/security/login-clear', {
      method: 'POST',
      headers,
      credentials: 'include',
      body: JSON.stringify({ identifier }),
    });
  } catch {
    // Non-blocking
  }
}

export async function requestForgotPasswordAlert(email: string): Promise<string> {
  try {
    const res = await fetch('/api/security/password-reset-request', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ email }),
    });
    const data = (await res.json().catch(() => ({}))) as { message?: string };
    return (
      data.message ||
      'If an eligible registered email address exists, password reset instructions have been sent.'
    );
  } catch {
    return 'If an eligible registered email address exists, password reset instructions have been sent.';
  }
}

export async function notifyPasswordResetComplete(email: string): Promise<void> {
  try {
    await fetch('/api/security/password-reset-complete', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ email }),
    });
  } catch {
    // Non-blocking
  }
}

export async function sendSecurityEmailNotification(params: {
  eventType:
    | 'LOGIN_SUCCESS'
    | 'NEW_DEVICE_LOGIN'
    | 'USER_ID_CHANGED'
    | 'PASSWORD_CHANGED'
    | 'PASSWORD_RESET_SUCCESS'
    | 'ADMIN_ACCOUNT_CREATED'
    | 'SECURITY_SETTINGS_CHANGED'
    | 'SESSION_TERMINATED'
    | 'TEST_ALERT';
  summary: string;
  actorDisplay?: string;
  recipientEmail?: string;
  extraNote?: string;
}): Promise<EmailNotifyResult> {
  try {
    const headers = await getAuthHeaders();
    if (!headers.Authorization) {
      return { sent: false, configured: false, error: 'Not authenticated.' };
    }
    const res = await fetch('/api/security/notify', {
      method: 'POST',
      headers,
      credentials: 'include',
      body: JSON.stringify(params),
    });
    return (await res.json()) as EmailNotifyResult;
  } catch (err) {
    return {
      sent: false,
      configured: false,
      error: err instanceof Error ? err.message : 'Unable to reach notification server.',
    };
  }
}

export async function sendTestSecurityEmail(recipientEmail?: string): Promise<EmailNotifyResult> {
  try {
    const headers = await getAuthHeaders();
    const res = await fetch('/api/security/test-email', {
      method: 'POST',
      headers,
      credentials: 'include',
      body: JSON.stringify(recipientEmail ? { recipientEmail } : {}),
    });
    return (await res.json()) as EmailNotifyResult;
  } catch (err) {
    return {
      sent: false,
      configured: false,
      error: err instanceof Error ? err.message : 'Unable to send test email.',
    };
  }
}

// =========================================================================
// FIRESTORE: USER ID ALIASES
// =========================================================================
export async function resolveUserIdAlias(rawIdentifier: string): Promise<string> {
  const trimmed = rawIdentifier.trim();
  if (!trimmed) return '';
  if (trimmed.includes('@')) {
    return trimmed.toLowerCase();
  }
  const aliasKey = normalizeAliasKey(trimmed);
  if (aliasKey.length >= 3) {
    try {
      const snap = await getDoc(doc(db, 'adminUserAliases', aliasKey));
      if (snap.exists()) {
        const alias = snap.data() as AdminUserAliasRecord;
        if (alias.isInternalId && alias.loginHandle) {
          return alias.loginHandle;
        }
      }
    } catch {
      // Fallback cleanly to deterministic synthetic domain email
    }
  }
  return resolveLoginIdentifierToEmail(trimmed);
}

export async function checkUserIdAvailability(
  candidateId: string,
  currentUid?: string,
): Promise<{ available: boolean; reason?: string }> {
  const cleanKey = normalizeAliasKey(candidateId);
  if (cleanKey.length < 3 || cleanKey.length > 48) {
    return {
      available: false,
      reason: 'User ID must be between 3 and 48 characters (letters, numbers, hyphens, underscores).',
    };
  }
  if (!/^[a-z0-9_-]+$/.test(cleanKey)) {
    return {
      available: false,
      reason: 'Only letters, numbers, hyphens (-), and underscores (_) are allowed.',
    };
  }

  try {
    const snap = await getDoc(doc(db, 'adminUserAliases', cleanKey));
    if (!snap.exists()) {
      return { available: true };
    }
    const existing = snap.data() as AdminUserAliasRecord;
    if (currentUid && existing.uid === currentUid) {
      return { available: true };
    }
    return { available: false, reason: 'This User ID is already assigned to another administrator.' };
  } catch {
    return { available: false, reason: 'Unable to verify User ID availability right now.' };
  }
}

export async function claimUserIdAlias(params: {
  uid: string;
  newUserId: string;
  oldUserId?: string;
  authEmail: string;
}): Promise<void> {
  const newKey = normalizeAliasKey(params.newUserId);
  const oldKey = params.oldUserId ? normalizeAliasKey(params.oldUserId) : '';
  const isInternalId = params.authEmail.toLowerCase().endsWith(`@${STAFF_ID_DOMAIN}`);
  const loginHandle = isInternalId ? params.authEmail.toLowerCase() : '';

  const path = `adminUserAliases/${newKey}`;
  try {
    await setDoc(doc(db, 'adminUserAliases', newKey), {
      uid: params.uid,
      userId: params.newUserId.trim().slice(0, 64),
      isInternalId,
      loginHandle,
      updatedAt: serverTimestamp(),
    });

    if (oldKey && oldKey !== newKey && oldKey.length >= 3) {
      const oldSnap = await getDoc(doc(db, 'adminUserAliases', oldKey));
      if (oldSnap.exists() && (oldSnap.data() as AdminUserAliasRecord).uid === params.uid) {
        await deleteDoc(doc(db, 'adminUserAliases', oldKey));
      }
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

// =========================================================================
// FIRESTORE: ADMIN SESSIONS
// =========================================================================
export async function recordAdminSession(params: {
  uid: string;
  sessionInfo: ServerSessionInfo;
  rememberMe: boolean;
}): Promise<string> {
  const sessionId = generateSafeDocId('sess');
  const ua = typeof navigator !== 'undefined' ? navigator.userAgent.slice(0, 380) : '';
  const path = `adminSessions/${sessionId}`;
  try {
    await setDoc(doc(db, 'adminSessions', sessionId), {
      uid: params.uid,
      sessionId,
      deviceLabel: params.sessionInfo.deviceLabel.slice(0, 160),
      browser: params.sessionInfo.browser.slice(0, 80),
      os: params.sessionInfo.os.slice(0, 80),
      ipAddress: params.sessionInfo.ipAddress.slice(0, 80),
      userAgent: ua,
      rememberMe: params.rememberMe,
      active: true,
      createdAt: serverTimestamp(),
      lastActiveAt: serverTimestamp(),
    });
    return sessionId;
  } catch (err) {
    console.warn('Could not record admin session:', err);
    return sessionId;
  }
}

export async function touchAdminSession(sessionId: string): Promise<void> {
  try {
    await updateDoc(doc(db, 'adminSessions', sessionId), {
      lastActiveAt: serverTimestamp(),
    });
  } catch {
    // Non-blocking heartbeat
  }
}

export async function getAdminSessionById(sessionId: string): Promise<AdminSessionRecord | null> {
  try {
    const snap = await getDoc(doc(db, 'adminSessions', sessionId));
    if (!snap.exists()) return null;
    return { ...(snap.data() as Omit<AdminSessionRecord, 'id'>), id: snap.id };
  } catch {
    return null;
  }
}

export async function listMyAdminSessions(
  uid: string,
  includeAllForSuperAdmin = false,
): Promise<AdminSessionRecord[]> {
  try {
    const q = includeAllForSuperAdmin
      ? query(collection(db, 'adminSessions'), limit(80))
      : query(collection(db, 'adminSessions'), where('uid', '==', uid), limit(50));
    const snap = await getDocs(q);
    const items = snap.docs.map((d) => ({
      ...(d.data() as Omit<AdminSessionRecord, 'id'>),
      id: d.id,
    }));
    items.sort((a, b) => {
      const ta = a.lastActiveAt ? a.lastActiveAt.toMillis() : 0;
      const tb = b.lastActiveAt ? b.lastActiveAt.toMillis() : 0;
      return tb - ta;
    });
    return items;
  } catch (err) {
    console.warn('Unable to list admin sessions:', err);
    return [];
  }
}

export async function revokeAdminSession(sessionId: string): Promise<void> {
  const path = `adminSessions/${sessionId}`;
  try {
    await updateDoc(doc(db, 'adminSessions', sessionId), {
      active: false,
      revokedAt: serverTimestamp(),
      lastActiveAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, path);
  }
}

export async function revokeOtherAdminSessions(
  uid: string,
  keepSessionId?: string | null,
): Promise<number> {
  const sessions = await listMyAdminSessions(uid, false);
  const targets = sessions.filter((s) => s.active && s.sessionId !== keepSessionId);
  if (targets.length === 0) return 0;

  const batch = writeBatch(db);
  for (const s of targets) {
    batch.update(doc(db, 'adminSessions', s.id), {
      active: false,
      revokedAt: serverTimestamp(),
      lastActiveAt: serverTimestamp(),
    });
  }
  await batch.commit();
  return targets.length;
}

export async function revokeAllAdminSessions(uid: string): Promise<number> {
  return revokeOtherAdminSessions(uid, null);
}

// =========================================================================
// FIRESTORE: APPEND-ONLY SECURITY LOGS
// =========================================================================
export async function logSecurityEvent(params: {
  actorRole: string;
  actorUserId?: string;
  eventType: SecurityEventType;
  severity: SecuritySeverity;
  summary: string;
  sessionInfo?: ServerSessionInfo;
}): Promise<void> {
  const user = auth.currentUser;
  if (!user) return;
  const info = params.sessionInfo ?? getFallbackSessionInfo();
  const logId = generateSafeDocId('sec');
  try {
    await setDoc(doc(db, 'securityLogs', logId), {
      actorUid: user.uid,
      actorEmail: (user.email ?? '').slice(0, 200),
      actorUserId: (params.actorUserId ?? '').slice(0, 64),
      actorRole: params.actorRole.slice(0, 40),
      eventType: params.eventType,
      severity: params.severity,
      summary: params.summary.slice(0, 500),
      ipAddress: info.ipAddress.slice(0, 80),
      deviceLabel: info.deviceLabel.slice(0, 160),
      browser: info.browser.slice(0, 80),
      createdAt: serverTimestamp(),
    });
  } catch (err) {
    console.warn('Security log write skipped:', err);
  }
}

export async function fetchRecentSecurityLogs(
  uid: string,
  canViewAll: boolean,
  maxItems = 50,
): Promise<SecurityLogRecord[]> {
  try {
    const q = canViewAll
      ? query(collection(db, 'securityLogs'), orderBy('createdAt', 'desc'), limit(maxItems))
      : query(
          collection(db, 'securityLogs'),
          where('actorUid', '==', uid),
          orderBy('createdAt', 'desc'),
          limit(maxItems),
        );
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({
      ...(d.data() as Omit<SecurityLogRecord, 'id'>),
      id: d.id,
    }));
  } catch {
    // Fallback without orderBy if composite index is not created yet
    try {
      const qFallback = canViewAll
        ? query(collection(db, 'securityLogs'), limit(maxItems))
        : query(collection(db, 'securityLogs'), where('actorUid', '==', uid), limit(maxItems));
      const snap = await getDocs(qFallback);
      const list = snap.docs.map((d) => ({
        ...(d.data() as Omit<SecurityLogRecord, 'id'>),
        id: d.id,
      }));
      list.sort((a, b) => {
        const ta = a.createdAt ? a.createdAt.toMillis() : 0;
        const tb = b.createdAt ? b.createdAt.toMillis() : 0;
        return tb - ta;
      });
      return list.slice(0, maxItems);
    } catch (err) {
      console.warn('Unable to load security logs:', err);
      return [];
    }
  }
}
