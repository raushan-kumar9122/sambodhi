import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import {
  User,
  browserLocalPersistence,
  browserSessionPersistence,
  onAuthStateChanged,
  sendPasswordResetEmail,
  setPersistence,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
} from 'firebase/auth';
import { doc, getDoc, serverTimestamp, setDoc, updateDoc } from 'firebase/firestore';
import {
  auth,
  BOOTSTRAPPED_SUPER_ADMIN_EMAIL,
  db,
  emailToInviteId,
  googleProvider,
} from '../lib/firebase';
import { AdminPermissions, AdminUserProfile, PermissionKey } from '../types/cms';
import { ROLE_PERMISSION_PRESETS } from '../data/cmsDefaults';
import { logAdminActivity } from '../services/cmsService';
import {
  ServerSessionInfo,
  checkLoginStatus,
  clearLoginFailures,
  fetchSessionInfo,
  getAdminSessionById,
  logSecurityEvent,
  recordAdminSession,
  reportFailedLogin,
  resolveUserIdAlias,
  revokeAdminSession,
  sendSecurityEmailNotification,
  touchAdminSession,
} from '../services/securityService';

const SESSION_ID_KEY = 'sr_active_admin_session_id';
const SESSION_CREATED_KEY = 'sr_active_admin_session_ts';

interface AuthContextValue {
  user: User | null;
  profile: AdminUserProfile | null;
  authReady: boolean;
  authError: string | null;
  isAuthorizedStaff: boolean;
  isSuperAdmin: boolean;
  isAdmin: boolean;
  currentSessionId: string | null;
  deviceInfo: ServerSessionInfo | null;
  loginLockoutSeconds: number;
  remainingAttempts: number | null;
  can: (perm: PermissionKey) => boolean;
  loginWithGoogle: (rememberMe?: boolean) => Promise<void>;
  loginWithEmail: (identifier: string, password: string, rememberMe?: boolean) => Promise<void>;
  requestPasswordReset: (email: string) => Promise<void>;
  refreshProfile: () => Promise<void>;
  logout: (options?: { reason?: string }) => Promise<void>;
  clearAuthError: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

function readStoredSessionId(): string | null {
  try {
    return window.sessionStorage.getItem(SESSION_ID_KEY);
  } catch {
    return null;
  }
}

function readStoredSessionCreated(): number {
  try {
    const raw = window.sessionStorage.getItem(SESSION_CREATED_KEY);
    return raw ? Number(raw) || 0 : 0;
  } catch {
    return 0;
  }
}

function writeStoredSession(sessionId: string, createdMs: number): void {
  try {
    window.sessionStorage.setItem(SESSION_ID_KEY, sessionId);
    window.sessionStorage.setItem(SESSION_CREATED_KEY, String(createdMs));
  } catch {
    // Ignore storage errors
  }
}

function clearStoredSession(): void {
  try {
    window.sessionStorage.removeItem(SESSION_ID_KEY);
    window.sessionStorage.removeItem(SESSION_CREATED_KEY);
  } catch {
    // Ignore storage errors
  }
}

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<AdminUserProfile | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [currentSessionId, setCurrentSessionId] = useState<string | null>(() => readStoredSessionId());
  const [deviceInfo, setDeviceInfo] = useState<ServerSessionInfo | null>(null);
  const [loginLockoutSeconds, setLoginLockoutSeconds] = useState(0);
  const [remainingAttempts, setRemainingAttempts] = useState<number | null>(null);

  const explicitLoginInProgressRef = useRef(false);

  // Decrement lockout countdown timer live
  useEffect(() => {
    if (loginLockoutSeconds <= 0) return;
    const timer = window.setInterval(() => {
      setLoginLockoutSeconds((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [loginLockoutSeconds]);

  const recordLoginAuditAndNotify = useCallback(
    async (
      firebaseUser: User,
      staffProfile: AdminUserProfile,
      rememberMe: boolean,
    ) => {
      const info = await fetchSessionInfo();
      setDeviceInfo(info);

      const sessionId = await recordAdminSession({
        uid: firebaseUser.uid,
        sessionInfo: info,
        rememberMe,
      });
      const createdMs = Date.now();
      writeStoredSession(sessionId, createdMs);
      setCurrentSessionId(sessionId);

      const existingDevices = Array.isArray(staffProfile.knownDevices)
        ? staffProfile.knownDevices
        : [];
      const isNewDevice =
        existingDevices.length > 0
          ? !existingDevices.includes(info.deviceFingerprint)
          : true;

      const updatedDevices = Array.from(
        new Set([info.deviceFingerprint, ...existingDevices]),
      ).slice(0, 20);

      void updateDoc(doc(db, 'adminUsers', firebaseUser.uid), {
        knownDevices: updatedDevices,
        lastLoginAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      }).catch(() => {});

      const actorDisplay = staffProfile.userId
        ? `${staffProfile.displayName} (${staffProfile.userId})`
        : staffProfile.displayName || firebaseUser.email || firebaseUser.uid;

      void logSecurityEvent({
        actorRole: staffProfile.role,
        actorUserId: staffProfile.userId,
        eventType: 'LOGIN_SUCCESS',
        severity: 'info',
        summary: `Administrator signed in (${rememberMe ? 'Remember Me enabled' : 'Single session'}).`,
        sessionInfo: info,
      });

      void logAdminActivity({
        actorRole: staffProfile.role,
        action: 'ADMIN_LOGIN',
        module: 'auth',
        targetId: firebaseUser.uid,
        summary: `${actorDisplay} signed in from ${info.deviceLabel} · ${info.browser}.`,
      });

      const alertsEnabled = staffProfile.securityAlertsEnabled !== false;
      const recipientEmail = staffProfile.notificationEmail?.trim() || undefined;

      if (isNewDevice && existingDevices.length > 0) {
        void logSecurityEvent({
          actorRole: staffProfile.role,
          actorUserId: staffProfile.userId,
          eventType: 'NEW_DEVICE_LOGIN',
          severity: 'warning',
          summary: `Sign-in detected from a new device or browser: ${info.deviceLabel}, ${info.browser}.`,
          sessionInfo: info,
        });

        if (alertsEnabled) {
          void sendSecurityEmailNotification({
            eventType: 'NEW_DEVICE_LOGIN',
            actorDisplay,
            recipientEmail,
            summary: `A new device or browser signed in to the Sambodhi Retreat Admin Panel (${info.deviceLabel}, ${info.browser}).`,
          });
        }
      } else if (alertsEnabled) {
        void sendSecurityEmailNotification({
          eventType: 'LOGIN_SUCCESS',
          actorDisplay,
          recipientEmail,
          summary: `${actorDisplay} successfully signed in to the Sambodhi Retreat Admin Panel.`,
        });
      }
    },
    [],
  );

  const checkSessionStillValid = useCallback(
    async (firebaseUser: User, data: AdminUserProfile): Promise<boolean> => {
      const storedId = readStoredSessionId();
      const createdMs = readStoredSessionCreated();

      if (
        data.sessionsInvalidatedAt &&
        createdMs > 0 &&
        data.sessionsInvalidatedAt.toMillis() > createdMs
      ) {
        clearStoredSession();
        setCurrentSessionId(null);
        await signOut(auth);
        setProfile(null);
        setAuthError(
          'Your session was terminated because your password was changed or all devices were signed out.',
        );
        return false;
      }

      if (storedId) {
        const sessionDoc = await getAdminSessionById(storedId);
        if (sessionDoc && sessionDoc.active === false) {
          clearStoredSession();
          setCurrentSessionId(null);
          await signOut(auth);
          setProfile(null);
          setAuthError('This session was revoked remotely. Please sign in again.');
          return false;
        }
        if (sessionDoc && sessionDoc.active) {
          void touchAdminSession(storedId);
        }
      } else if (firebaseUser.uid) {
        // Hydrate server device info cleanly on resumed sessions
        const info = await fetchSessionInfo();
        setDeviceInfo(info);
        const sessionId = await recordAdminSession({
          uid: firebaseUser.uid,
          sessionInfo: info,
          rememberMe: true,
        });
        writeStoredSession(sessionId, Date.now());
        setCurrentSessionId(sessionId);
      }

      return true;
    },
    [],
  );

  const resolveStaffProfile = useCallback(
    async (
      firebaseUser: User,
      options?: { isExplicitLogin?: boolean; rememberMe?: boolean },
    ): Promise<AdminUserProfile | null> => {
      if (!firebaseUser.email) {
        setProfile(null);
        setAuthError('Unable to verify staff account identifier. Please contact a Super Admin.');
        return null;
      }

      const userRef = doc(db, 'adminUsers', firebaseUser.uid);
      const emailLower = firebaseUser.email.toLowerCase();

      try {
        // 1. Check existing UID-bound adminUsers record first.
        const snap = await getDoc(userRef);

        if (snap.exists()) {
          const data = snap.data() as AdminUserProfile;
          if (!data.active) {
            setProfile(null);
            setAuthError('This staff account has been deactivated by a Super Admin.');
            return null;
          }

          if (!options?.isExplicitLogin) {
            const valid = await checkSessionStillValid(firebaseUser, data);
            if (!valid) return null;
          }

          const hydrated: AdminUserProfile = { ...data, uid: firebaseUser.uid };
          setProfile(hydrated);
          setAuthError(null);

          if (options?.isExplicitLogin) {
            await recordLoginAuditAndNotify(
              firebaseUser,
              hydrated,
              options.rememberMe ?? true,
            );
          } else {
            void updateDoc(userRef, {
              lastLoginAt: serverTimestamp(),
              updatedAt: serverTimestamp(),
            }).catch(() => {});
          }
          return hydrated;
        }

        // 2. Email-based privilege bootstrapping and invitation activation strictly require a verified email.
        if (!firebaseUser.emailVerified) {
          setProfile(null);
          setAuthError(
            'Your account email must be verified before activating an invited staff account.',
          );
          return null;
        }

        // First-time bootstrap for verified Super Admin
        if (emailLower === BOOTSTRAPPED_SUPER_ADMIN_EMAIL) {
          const superProfile: AdminUserProfile = {
            uid: firebaseUser.uid,
            email: emailLower,
            displayName: firebaseUser.displayName || 'Sambodhi Super Admin',
            role: 'SUPER_ADMIN',
            active: true,
            permissions: ROLE_PERMISSION_PRESETS.SUPER_ADMIN,
            securityAlertsEnabled: true,
          };
          await setDoc(userRef, {
            ...superProfile,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
            lastLoginAt: serverTimestamp(),
          });
          setProfile(superProfile);
          setAuthError(null);
          await recordLoginAuditAndNotify(
            firebaseUser,
            superProfile,
            options?.rememberMe ?? true,
          );
          return superProfile;
        }

        // Check pre-authorized Super Admin invitation
        const inviteId = emailToInviteId(emailLower);
        const inviteSnap = await getDoc(doc(db, 'adminInvites', inviteId));
        if (inviteSnap.exists()) {
          const invite = inviteSnap.data() as {
            userId?: string;
            email: string;
            displayName: string;
            role: AdminUserProfile['role'];
            permissions: AdminPermissions;
            active: boolean;
          };
          if (invite.active && invite.email.toLowerCase() === emailLower) {
            const activated: AdminUserProfile = {
              uid: firebaseUser.uid,
              ...(invite.userId ? { userId: invite.userId } : {}),
              email: emailLower,
              displayName: invite.displayName || firebaseUser.displayName || emailLower,
              role: invite.role,
              active: true,
              permissions: invite.permissions,
              securityAlertsEnabled: true,
            };
            await setDoc(userRef, {
              ...activated,
              createdAt: serverTimestamp(),
              updatedAt: serverTimestamp(),
              lastLoginAt: serverTimestamp(),
            });
            setProfile(activated);
            setAuthError(null);
            void logAdminActivity({
              actorRole: invite.role,
              action: 'ACTIVATE_INVITE',
              module: 'auth',
              targetId: firebaseUser.uid,
              summary: `Activated invited staff account (${emailLower}) as ${invite.role}.`,
            });
            await recordLoginAuditAndNotify(
              firebaseUser,
              activated,
              options?.rememberMe ?? true,
            );
            return activated;
          }
        }

        setProfile(null);
        setAuthError(
          'Access denied. This account is not authorized as Sambodhi Retreat staff. Contact a Super Admin to be invited.',
        );
        return null;
      } catch (err) {
        console.error('Staff profile resolution error:', err);
        setProfile(null);
        setAuthError('Unable to verify staff authorization. Please check your permissions and try again.');
        return null;
      }
    },
    [checkSessionStillValid, recordLoginAuditAndNotify],
  );

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      setUser(firebaseUser);
      if (firebaseUser) {
        if (!explicitLoginInProgressRef.current) {
          await resolveStaffProfile(firebaseUser, { isExplicitLogin: false });
        }
      } else {
        setProfile(null);
        setCurrentSessionId(null);
      }
      setAuthReady(true);
    });
    return unsubscribe;
  }, [resolveStaffProfile]);

  // Re-validate session when window regains focus (catches remote session revokes quickly)
  useEffect(() => {
    if (!user || !profile) return;
    const onFocus = () => {
      void checkSessionStillValid(user, profile);
    };
    window.addEventListener('focus', onFocus);
    return () => window.removeEventListener('focus', onFocus);
  }, [checkSessionStillValid, profile, user]);

  const refreshProfile = useCallback(async () => {
    if (!auth.currentUser) return;
    const snap = await getDoc(doc(db, 'adminUsers', auth.currentUser.uid));
    if (snap.exists()) {
      setProfile({ ...(snap.data() as AdminUserProfile), uid: auth.currentUser.uid });
    }
  }, []);

  const loginWithGoogle = useCallback(
    async (rememberMe = true) => {
      setAuthError(null);
      explicitLoginInProgressRef.current = true;
      try {
        await setPersistence(
          auth,
          rememberMe ? browserLocalPersistence : browserSessionPersistence,
        );
        const cred = await signInWithPopup(auth, googleProvider);
        if (cred.user) {
          await resolveStaffProfile(cred.user, { isExplicitLogin: true, rememberMe });
        }
      } catch (err: unknown) {
        const message = err instanceof Error ? err.message : 'Google sign-in failed.';
        if (message.includes('popup-closed-by-user')) {
          setAuthError('Sign-in popup was closed before completing authentication.');
        } else {
          setAuthError(message);
        }
      } finally {
        explicitLoginInProgressRef.current = false;
      }
    },
    [resolveStaffProfile],
  );

  const loginWithEmail = useCallback(
    async (identifier: string, password: string, rememberMe = true) => {
      setAuthError(null);

      // 1. Check server-side rate-limit / temporary lockout status first
      const status = await checkLoginStatus(identifier);
      if (status.locked) {
        setLoginLockoutSeconds(status.retryAfterSeconds);
        setRemainingAttempts(0);
        const mins = Math.max(1, Math.ceil(status.retryAfterSeconds / 60));
        setAuthError(
          `Too many failed login attempts. Access is temporarily locked for approximately ${mins} minute${mins === 1 ? '' : 's'}.`,
        );
        return;
      }

      explicitLoginInProgressRef.current = true;
      try {
        await setPersistence(
          auth,
          rememberMe ? browserLocalPersistence : browserSessionPersistence,
        );
        const resolvedEmail = await resolveUserIdAlias(identifier);
        const cred = await signInWithEmailAndPassword(auth, resolvedEmail, password);
        if (cred.user) {
          setLoginLockoutSeconds(0);
          setRemainingAttempts(null);
          await clearLoginFailures(identifier);
          await resolveStaffProfile(cred.user, { isExplicitLogin: true, rememberMe });
        }
      } catch (err: unknown) {
        const code = (err as { code?: string })?.code ?? '';
        if (code === 'auth/operation-not-allowed') {
          setAuthError(
            'User ID / Password sign-in is not yet enabled in Firebase Console. Enable Email/Password under Firebase Console → Authentication → Sign-in method, or use Google Sign-In.',
          );
        } else if (
          code === 'auth/invalid-credential' ||
          code === 'auth/wrong-password' ||
          code === 'auth/user-not-found' ||
          code === 'auth/invalid-email'
        ) {
          const failure = await reportFailedLogin(identifier);
          setRemainingAttempts(failure.remainingAttempts);
          if (failure.locked) {
            setLoginLockoutSeconds(failure.retryAfterSeconds);
            const mins = Math.max(1, Math.ceil(failure.retryAfterSeconds / 60));
            setAuthError(
              `Account temporarily locked after repeated failed attempts. Try again in ${mins} minute${mins === 1 ? '' : 's'}.`,
            );
          } else {
            setAuthError(
              `Invalid User ID / email address or password. (${failure.remainingAttempts} attempt${failure.remainingAttempts === 1 ? '' : 's'} remaining before temporary lockout.)`,
            );
          }
        } else if (code === 'auth/too-many-requests') {
          setAuthError('Too many sign-in attempts. Please wait a few minutes before retrying.');
        } else {
          setAuthError(err instanceof Error ? err.message : 'Unable to sign in.');
        }
      } finally {
        explicitLoginInProgressRef.current = false;
      }
    },
    [resolveStaffProfile],
  );

  const requestPasswordReset = useCallback(async (email: string) => {
    setAuthError(null);
    const trimmed = email.trim().toLowerCase();
    const continueUrl = `${window.location.origin}/admin/reset-password`;
    await sendPasswordResetEmail(auth, trimmed, {
      url: continueUrl,
      handleCodeInApp: false,
    });
  }, []);

  const logout = useCallback(
    async (options?: { reason?: string }) => {
      const currentRole = profile?.role ?? 'STAFF';
      const storedSessionId = readStoredSessionId();
      if (auth.currentUser) {
        if (storedSessionId) {
          await revokeAdminSession(storedSessionId).catch(() => {});
        }
        await logSecurityEvent({
          actorRole: currentRole,
          actorUserId: profile?.userId,
          eventType: 'SESSION_TERMINATED',
          severity: 'info',
          summary: options?.reason || 'Administrator signed out securely.',
          sessionInfo: deviceInfo ?? undefined,
        });
        await logAdminActivity({
          actorRole: currentRole,
          action: 'ADMIN_LOGOUT',
          module: 'auth',
          targetId: auth.currentUser.uid,
          summary: `Staff user (${auth.currentUser.email ?? auth.currentUser.uid}) signed out.`,
        });
      }
      clearStoredSession();
      setCurrentSessionId(null);
      await signOut(auth);
      setProfile(null);
      setAuthError(options?.reason ?? null);
    },
    [deviceInfo, profile?.role, profile?.userId],
  );

  const isAuthorizedStaff = Boolean(user && profile && profile.active);
  const isSuperAdmin = Boolean(isAuthorizedStaff && profile?.role === 'SUPER_ADMIN');
  const isAdmin = Boolean(
    isAuthorizedStaff && (profile?.role === 'SUPER_ADMIN' || profile?.role === 'ADMIN'),
  );

  const can = useCallback(
    (perm: PermissionKey): boolean => {
      if (!isAuthorizedStaff || !profile) return false;
      if (profile.role === 'SUPER_ADMIN') return true;
      return Boolean(profile.permissions?.[perm]);
    },
    [isAuthorizedStaff, profile],
  );

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      profile,
      authReady,
      authError,
      isAuthorizedStaff,
      isSuperAdmin,
      isAdmin,
      currentSessionId,
      deviceInfo,
      loginLockoutSeconds,
      remainingAttempts,
      can,
      loginWithGoogle,
      loginWithEmail,
      requestPasswordReset,
      refreshProfile,
      logout,
      clearAuthError: () => setAuthError(null),
    }),
    [
      user,
      profile,
      authReady,
      authError,
      isAuthorizedStaff,
      isSuperAdmin,
      isAdmin,
      currentSessionId,
      deviceInfo,
      loginLockoutSeconds,
      remainingAttempts,
      can,
      loginWithGoogle,
      loginWithEmail,
      requestPasswordReset,
      refreshProfile,
      logout,
    ],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
