import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  User,
  onAuthStateChanged,
  signInWithPopup,
  signInWithEmailAndPassword,
  signOut,
  sendPasswordResetEmail,
} from 'firebase/auth';
import { doc, getDoc, serverTimestamp, setDoc, updateDoc } from 'firebase/firestore';
import {
  auth,
  BOOTSTRAPPED_SUPER_ADMIN_EMAIL,
  db,
  emailToInviteId,
  googleProvider,
  resolveLoginIdentifierToEmail,
} from '../lib/firebase';
import { AdminPermissions, AdminUserProfile, PermissionKey } from '../types/cms';
import { ROLE_PERMISSION_PRESETS } from '../data/cmsDefaults';
import { logAdminActivity } from '../services/cmsService';

interface AuthContextValue {
  user: User | null;
  profile: AdminUserProfile | null;
  authReady: boolean;
  authError: string | null;
  isAuthorizedStaff: boolean;
  isSuperAdmin: boolean;
  isAdmin: boolean;
  can: (perm: PermissionKey) => boolean;
  loginWithGoogle: () => Promise<void>;
  loginWithEmail: (identifier: string, password: string) => Promise<void>;
  requestPasswordReset: (email: string) => Promise<void>;
  logout: () => Promise<void>;
  clearAuthError: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<AdminUserProfile | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const resolveStaffProfile = useCallback(async (firebaseUser: User) => {
    if (!firebaseUser.email) {
      setProfile(null);
      setAuthError('Unable to verify staff account identifier. Please contact a Super Admin.');
      return;
    }

    const userRef = doc(db, 'adminUsers', firebaseUser.uid);
    const emailLower = firebaseUser.email.toLowerCase();

    try {
      // 1. Check existing UID-bound adminUsers record first.
      // Super-Admin-provisioned User ID + Password accounts have an explicit UID record
      // and do not require email verification.
      const snap = await getDoc(userRef);

      if (snap.exists()) {
        const data = snap.data() as AdminUserProfile;
        if (!data.active) {
          setProfile(null);
          setAuthError('This staff account has been deactivated by a Super Admin.');
          return;
        }
        setProfile({ ...data, uid: firebaseUser.uid });
        setAuthError(null);
        void updateDoc(userRef, {
          lastLoginAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        }).catch(() => {});
        return;
      }

      // 2. Email-based privilege bootstrapping and invitation activation strictly require a verified email.
      if (!firebaseUser.emailVerified) {
        setProfile(null);
        setAuthError(
          'Your account email must be verified before activating an invited staff account.',
        );
        return;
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
        };
        await setDoc(userRef, {
          ...superProfile,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
          lastLoginAt: serverTimestamp(),
        });
        setProfile(superProfile);
        setAuthError(null);
        void logAdminActivity({
          actorRole: 'SUPER_ADMIN',
          action: 'ADMIN_LOGIN',
          module: 'auth',
          targetId: firebaseUser.uid,
          summary: `Bootstrapped Super Admin account (${emailLower}) signed in.`,
        });
        return;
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
          return;
        }
      }

      setProfile(null);
      setAuthError(
        'Access denied. This account is not authorized as Sambodhi Retreat staff. Contact a Super Admin to be invited.',
      );
    } catch (err) {
      console.error('Staff profile resolution error:', err);
      setProfile(null);
      setAuthError('Unable to verify staff authorization. Please check your permissions and try again.');
    }
  }, []);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      setUser(firebaseUser);
      if (firebaseUser) {
        await resolveStaffProfile(firebaseUser);
      } else {
        setProfile(null);
      }
      setAuthReady(true);
    });
    return unsubscribe;
  }, [resolveStaffProfile]);

  const loginWithGoogle = useCallback(async () => {
    setAuthError(null);
    try {
      const cred = await signInWithPopup(auth, googleProvider);
      if (cred.user) {
        await resolveStaffProfile(cred.user);
      }
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Google sign-in failed.';
      if (message.includes('popup-closed-by-user')) {
        setAuthError('Sign-in popup was closed before completing authentication.');
      } else {
        setAuthError(message);
      }
    }
  }, [resolveStaffProfile]);

  const loginWithEmail = useCallback(
    async (identifier: string, password: string) => {
      setAuthError(null);
      try {
        const resolvedEmail = resolveLoginIdentifierToEmail(identifier);
        const cred = await signInWithEmailAndPassword(auth, resolvedEmail, password);
        if (cred.user) {
          await resolveStaffProfile(cred.user);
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
          setAuthError('Invalid User ID / email address or password.');
        } else if (code === 'auth/too-many-requests') {
          setAuthError('Too many sign-in attempts. Please wait a few minutes before retrying.');
        } else {
          setAuthError(err instanceof Error ? err.message : 'Unable to sign in.');
        }
      }
    },
    [resolveStaffProfile],
  );

  const requestPasswordReset = useCallback(async (email: string) => {
    setAuthError(null);
    await sendPasswordResetEmail(auth, email.trim());
  }, []);

  const logout = useCallback(async () => {
    const currentRole = profile?.role ?? 'STAFF';
    if (auth.currentUser) {
      await logAdminActivity({
        actorRole: currentRole,
        action: 'ADMIN_LOGOUT',
        module: 'auth',
        targetId: auth.currentUser.uid,
        summary: `Staff user (${auth.currentUser.email ?? auth.currentUser.uid}) signed out.`,
      });
    }
    await signOut(auth);
    setProfile(null);
    setAuthError(null);
  }, [profile?.role]);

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
      can,
      loginWithGoogle,
      loginWithEmail,
      requestPasswordReset,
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
      can,
      loginWithGoogle,
      loginWithEmail,
      requestPasswordReset,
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
