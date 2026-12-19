import React, { useCallback, useEffect, useState } from 'react';
import {
  createUserWithEmailAndPassword,
  sendPasswordResetEmail,
  signOut,
} from 'firebase/auth';
import {
  Check,
  Copy,
  Eye,
  EyeOff,
  KeyRound,
  Mail,
  RefreshCw,
  Shield,
  Sparkles,
  Trash2,
  UserCheck,
  UserPlus,
  UserX,
  X,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import {
  auth,
  generateStaffUserId,
  generateStrongPassword,
  getSecondaryAuth,
  resolveLoginIdentifierToEmail,
  sanitizeStaffUserId,
  STAFF_ID_DOMAIN,
} from '../../lib/firebase';
import { ROLE_PERMISSION_PRESETS } from '../../data/cmsDefaults';
import {
  createProvisionedAdminUserDoc,
  deleteCmsDocument,
  fetchCollectionAdmin,
  saveAdminInvite,
  updateAdminUserAccount,
} from '../../services/cmsService';
import {
  claimUserIdAlias,
  logSecurityEvent,
  sendSecurityEmailNotification,
} from '../../services/securityService';
import {
  AdminInviteRecord,
  AdminPermissions,
  AdminRole,
  AdminUserProfile,
  PermissionKey,
} from '../../types/cms';

const PERM_LABELS: { key: PermissionKey; label: string }[] = [
  { key: 'pages', label: 'Pages & Builder' },
  { key: 'design', label: 'Design Studio' },
  { key: 'media', label: 'Media Library' },
  { key: 'content', label: 'Content & Events' },
  { key: 'accommodations', label: 'Accommodations' },
  { key: 'bookings', label: 'Bookings & Enquiries' },
  { key: 'dining', label: 'Dining' },
  { key: 'experiences', label: 'Experiences' },
  { key: 'gallery', label: 'Gallery & Video' },
  { key: 'testimonials', label: 'Testimonials' },
  { key: 'offers', label: 'Offers & Packages' },
  { key: 'seo', label: 'SEO Manager' },
  { key: 'navigation', label: 'Navigation & Footer' },
  { key: 'settings', label: 'Website Settings' },
  { key: 'logs', label: 'Activity Logs' },
  { key: 'users', label: 'User Management' },
];

interface GeneratedCredentialsPreview {
  displayName: string;
  role: AdminRole;
  userId: string;
  password: string;
  loginUrl: string;
}

export const UserManagementModule: React.FC = () => {
  const { profile, user, isSuperAdmin } = useAuth();

  const [users, setUsers] = useState<AdminUserProfile[]>([]);
  const [invites, setInvites] = useState<AdminInviteRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState<string | null>(null);
  const [errorNotice, setErrorNotice] = useState<string | null>(null);

  // Mode: 'credentials' (Self-Generate User ID & Password) vs 'invite' (Google / Verified Email)
  const [creationMode, setCreationMode] = useState<'credentials' | 'invite'>('credentials');

  // Shared form fields
  const [displayName, setDisplayName] = useState('');
  const [role, setRole] = useState<AdminRole>('EDITOR');
  const [permissions, setPermissions] = useState<AdminPermissions>(
    ROLE_PERMISSION_PRESETS.EDITOR,
  );

  // Self-generated User ID & Password fields
  const [staffUserId, setStaffUserId] = useState<string>(() => generateStaffUserId('EDITOR'));
  const [generatedPassword, setGeneratedPassword] = useState<string>(() =>
    generateStrongPassword(14),
  );
  const [showPassword, setShowPassword] = useState(true);

  // Google / Email invite field
  const [inviteEmail, setInviteEmail] = useState('');

  const [submitting, setSubmitting] = useState(false);

  // One-time memory-only credentials card displayed right after account creation (never saved in DB)
  const [createdCreds, setCreatedCreds] = useState<GeneratedCredentialsPreview | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [userList, inviteList] = await Promise.all([
        fetchCollectionAdmin<AdminUserProfile>('adminUsers', 100),
        fetchCollectionAdmin<AdminInviteRecord>('adminInvites', 100),
      ]);
      setUsers(userList);
      setInvites(inviteList);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (isSuperAdmin) {
      void load();
    }
  }, [isSuperAdmin, load]);

  if (!isSuperAdmin) {
    return (
      <div className="border border-red-200 bg-[#FFFFFF] p-8 text-center text-xs text-red-900">
        Only a Super Admin can manage administrative accounts and RBAC permissions.
      </div>
    );
  }

  const copyText = async (key: string, value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedKey(key);
      window.setTimeout(() => {
        setCopiedKey((prev) => (prev === key ? null : prev));
      }, 2000);
    } catch {
      setNotice('Copy blocked by browser — please select and copy manually.');
    }
  };

  const handleRolePreset = (nextRole: AdminRole) => {
    setRole(nextRole);
    setPermissions({ ...ROLE_PERMISSION_PRESETS[nextRole] });
    if (/^SR-(SA|AD|ED|BM|ST)-\d{4}$/.test(staffUserId)) {
      setStaffUserId(generateStaffUserId(nextRole));
    }
  };

  const handleRegenerateId = () => {
    setStaffUserId(generateStaffUserId(role));
  };

  const handleRegeneratePassword = () => {
    setGeneratedPassword(generateStrongPassword(14));
  };

  const handleAutoGenerateBoth = () => {
    setStaffUserId(generateStaffUserId(role));
    setGeneratedPassword(generateStrongPassword(14));
    setShowPassword(true);
  };

  const handleCreateCredentialsAccount = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile) return;
    setNotice(null);
    setErrorNotice(null);

    const cleanId = sanitizeStaffUserId(staffUserId);
    const trimmedPassword = generatedPassword.trim();

    if (cleanId.length < 4) {
      setErrorNotice('User ID must be at least 4 characters (letters, numbers, hyphens, underscores).');
      return;
    }
    if (trimmedPassword.length < 6) {
      setErrorNotice('Password must be at least 6 characters long.');
      return;
    }

    setSubmitting(true);
    try {
      const authEmail = resolveLoginIdentifierToEmail(cleanId);
      const secondaryAuth = getSecondaryAuth();
      const created = await createUserWithEmailAndPassword(
        secondaryAuth,
        authEmail,
        trimmedPassword,
      );

      try {
        await createProvisionedAdminUserDoc({
          uid: created.user.uid,
          userId: cleanId,
          email: authEmail,
          displayName: displayName.trim() || cleanId,
          role,
          permissions,
          actorRole: profile.role,
        });
        await claimUserIdAlias({
          uid: created.user.uid,
          newUserId: cleanId,
          authEmail,
        }).catch(() => {});
      } finally {
        await signOut(secondaryAuth);
      }

      void logSecurityEvent({
        actorRole: profile.role,
        actorUserId: profile.userId,
        eventType: 'ADMIN_ACCOUNT_CREATED',
        severity: 'warning',
        summary: `New admin account "${cleanId}" created with role ${role}.`,
      });
      void sendSecurityEmailNotification({
        eventType: 'ADMIN_ACCOUNT_CREATED',
        actorDisplay: profile.userId ? `${profile.displayName} (${profile.userId})` : profile.displayName,
        recipientEmail: profile.notificationEmail?.trim() || undefined,
        summary: `A new ${role} administrator account (${cleanId}) was created by ${profile.displayName}. For security, no password is included in this email.`,
      });

      const loginUrl = `${window.location.origin}/admin/login`;
      setCreatedCreds({
        displayName: displayName.trim() || cleanId,
        role,
        userId: cleanId,
        password: trimmedPassword,
        loginUrl,
      });

      setDisplayName('');
      setStaffUserId(generateStaffUserId(role));
      setGeneratedPassword(generateStrongPassword(14));
      await load();
      setNotice(
        `Staff account "${cleanId}" created successfully! Copy the generated credentials below — the password is never stored in the database.`,
      );
    } catch (err: unknown) {
      const code = (err as { code?: string })?.code ?? '';
      if (code === 'auth/operation-not-allowed') {
        setErrorNotice(
          'Email/Password authentication is currently disabled in Firebase Console. Open Firebase Console → Authentication → Sign-in method and enable "Email/Password" to create User ID & Password accounts.',
        );
      } else if (code === 'auth/email-already-in-use') {
        setErrorNotice(
          `User ID "${cleanId}" is already taken. Click "Generate ID" to pick a new unique User ID.`,
        );
      } else if (code === 'auth/weak-password') {
        setErrorNotice('Password is too weak. Click "Generate Password" for a strong 14-character password.');
      } else {
        setErrorNotice(err instanceof Error ? err.message : 'Unable to create staff account.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleInviteStaff = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile) return;
    setSubmitting(true);
    setNotice(null);
    setErrorNotice(null);
    try {
      await saveAdminInvite({
        email: inviteEmail,
        displayName: displayName.trim() || inviteEmail.split('@')[0],
        role,
        permissions,
        active: true,
        actorRole: profile.role,
      });

      void logSecurityEvent({
        actorRole: profile.role,
        actorUserId: profile.userId,
        eventType: 'ADMIN_ACCOUNT_CREATED',
        severity: 'warning',
        summary: `New Google/Email staff invitation authorized (${role}).`,
      });
      void sendSecurityEmailNotification({
        eventType: 'ADMIN_ACCOUNT_CREATED',
        actorDisplay: profile.userId ? `${profile.displayName} (${profile.userId})` : profile.displayName,
        recipientEmail: profile.notificationEmail?.trim() || undefined,
        summary: `A new ${role} staff invitation was authorized by ${profile.displayName}.`,
      });

      setInviteEmail('');
      setDisplayName('');
      await load();
      setNotice(
        'Authorized staff invitation saved. They can sign in immediately via "Sign In with Google" at /admin/login using this verified email.',
      );
    } catch (err) {
      setErrorNotice(err instanceof Error ? err.message : 'Unable to authorize staff invitation.');
    } finally {
      setSubmitting(false);
    }
  };

  const toggleUserActive = async (target: AdminUserProfile) => {
    if (!profile || target.uid === user?.uid) return;
    await updateAdminUserAccount(
      target.uid,
      {
        displayName: target.displayName,
        role: target.role,
        active: !target.active,
        permissions: target.permissions,
      },
      profile.role,
    );
    await load();
    setNotice(`${target.displayName} is now ${!target.active ? 'active' : 'deactivated'}.`);
  };

  const changeUserRole = async (target: AdminUserProfile, nextRole: AdminRole) => {
    if (!profile || target.uid === user?.uid) return;
    await updateAdminUserAccount(
      target.uid,
      {
        displayName: target.displayName,
        role: nextRole,
        active: target.active,
        permissions: ROLE_PERMISSION_PRESETS[nextRole],
      },
      profile.role,
    );
    await load();
    setNotice(`Updated ${target.displayName} to ${nextRole}.`);
  };

  const handleSendReset = async (targetEmail: string) => {
    setErrorNotice(null);
    try {
      await sendPasswordResetEmail(auth, targetEmail);
      setNotice(`Sent Firebase password reset email to ${targetEmail}.`);
    } catch (err) {
      setErrorNotice(err instanceof Error ? err.message : 'Could not send password reset email.');
    }
  };

  const revokeInvite = async (inv: AdminInviteRecord) => {
    if (!profile) return;
    await deleteCmsDocument('adminInvites', inv.id, `invite (${inv.email})`, profile.role);
    await load();
    setNotice(`Revoked staff invitation for ${inv.email}.`);
  };

  return (
    <div className="space-y-6 text-xs">
      <div>
        <h2 className="font-serif text-2xl text-[#10291F]">
          Admin User Management & Credential Generator
        </h2>
        <p className="text-xs text-[#292B28]/65">
          Generate custom or automatic Staff User IDs and strong passwords, assign RBAC roles, or invite verified Google accounts.
        </p>
      </div>

      {notice ? (
        <div className="border border-[#A88A36]/45 bg-[#FFFFFF] px-4 py-3 text-xs text-[#10291F]">
          {notice}
        </div>
      ) : null}

      {errorNotice ? (
        <div className="border border-red-300 bg-red-50 px-4 py-3 text-xs leading-relaxed text-red-900">
          {errorNotice}
        </div>
      ) : null}

      {/* One-Time Generated Credentials Card (Memory-Only, Never Persisted in DB) */}
      {createdCreds ? (
        <div className="border-2 border-[#A88A36] bg-[#10291F] p-6 text-[#F8F6EF] shadow-lg">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="text-[10.5px] font-semibold uppercase tracking-[0.2em] text-[#DFC57B]">
                One-Time Staff Login Credentials Ready
              </p>
              <h3 className="mt-1 font-serif text-xl text-[#FFFFFF]">
                {createdCreds.displayName} · {createdCreds.role.replace('_', ' ')}
              </h3>
              <p className="mt-1 text-[11px] text-[#F8F6EF]/75">
                Share these credentials securely with the staff member. For security, this password is encrypted by Firebase Auth and cannot be viewed again after you dismiss this box.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setCreatedCreds(null)}
              aria-label="Dismiss credentials panel"
              className="border border-[#F8F6EF]/20 p-1.5 text-[#F8F6EF]/75 hover:border-[#DFC57B] hover:text-[#FFFFFF]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="flex items-center justify-between gap-3 border border-[#DFC57B]/30 bg-[#173D32] px-4 py-3">
              <div>
                <p className="text-[10px] uppercase tracking-[0.16em] text-[#DFC57B]">
                  Staff User ID
                </p>
                <p className="mt-0.5 font-mono text-base font-semibold tracking-wider text-[#FFFFFF]">
                  {createdCreds.userId}
                </p>
              </div>
              <button
                type="button"
                onClick={() => void copyText('cred-id', createdCreds.userId)}
                className="inline-flex items-center gap-1.5 border border-[#DFC57B]/40 px-2.5 py-1.5 text-[11px] font-medium text-[#DFC57B] hover:bg-[#DFC57B] hover:text-[#10291F]"
              >
                {copiedKey === 'cred-id' ? (
                  <>
                    <Check className="h-3.5 w-3.5" />
                    <span>Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" />
                    <span>Copy ID</span>
                  </>
                )}
              </button>
            </div>

            <div className="flex items-center justify-between gap-3 border border-[#DFC57B]/30 bg-[#173D32] px-4 py-3">
              <div>
                <p className="text-[10px] uppercase tracking-[0.16em] text-[#DFC57B]">
                  Generated Password
                </p>
                <p className="mt-0.5 font-mono text-base font-semibold tracking-wider text-[#FFFFFF]">
                  {createdCreds.password}
                </p>
              </div>
              <button
                type="button"
                onClick={() => void copyText('cred-pw', createdCreds.password)}
                className="inline-flex items-center gap-1.5 border border-[#DFC57B]/40 px-2.5 py-1.5 text-[11px] font-medium text-[#DFC57B] hover:bg-[#DFC57B] hover:text-[#10291F]"
              >
                {copiedKey === 'cred-pw' ? (
                  <>
                    <Check className="h-3.5 w-3.5" />
                    <span>Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" />
                    <span>Copy PW</span>
                  </>
                )}
              </button>
            </div>
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[#F8F6EF]/15 pt-4">
            <p className="text-[11px] text-[#F8F6EF]/75">
              Admin Login Portal: <span className="font-mono text-[#DFC57B]">{createdCreds.loginUrl}</span>
            </p>
            <button
              type="button"
              onClick={() =>
                void copyText(
                  'cred-all',
                  `Sambodhi Retreat Admin Login\nStaff Name: ${createdCreds.displayName}\nRole: ${createdCreds.role}\nLogin URL: ${createdCreds.loginUrl}\nUser ID: ${createdCreds.userId}\nPassword: ${createdCreds.password}`,
                )
              }
              className="inline-flex items-center gap-2 bg-[#A88A36] px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#10291F] hover:bg-[#DFC57B]"
            >
              {copiedKey === 'cred-all' ? (
                <>
                  <Check className="h-3.5 w-3.5" />
                  <span>Full Login Card Copied</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" />
                  <span>Copy Complete Login Details</span>
                </>
              )}
            </button>
          </div>
        </div>
      ) : null}

      {/* Create / Authorize Staff Panel */}
      <div className="border border-[#173D32]/12 bg-[#FFFFFF]">
        {/* Mode Tabs */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#173D32]/12 bg-[#F8F6EF] px-6 py-3.5">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setCreationMode('credentials');
                setErrorNotice(null);
              }}
              className={`inline-flex items-center gap-2 px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.14em] transition-colors ${
                creationMode === 'credentials'
                  ? 'bg-[#173D32] text-[#FFFFFF]'
                  : 'border border-[#173D32]/20 bg-[#FFFFFF] text-[#173D32] hover:bg-[#173D32]/5'
              }`}
            >
              <KeyRound className="h-3.5 w-3.5 text-[#DFC57B]" />
              <span>Generate User ID & Password</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setCreationMode('invite');
                setErrorNotice(null);
              }}
              className={`inline-flex items-center gap-2 px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.14em] transition-colors ${
                creationMode === 'invite'
                  ? 'bg-[#173D32] text-[#FFFFFF]'
                  : 'border border-[#173D32]/20 bg-[#FFFFFF] text-[#173D32] hover:bg-[#173D32]/5'
              }`}
            >
              <Mail className="h-3.5 w-3.5 text-[#A88A36]" />
              <span>Invite via Google Email</span>
            </button>
          </div>

          {creationMode === 'credentials' ? (
            <button
              type="button"
              onClick={handleAutoGenerateBoth}
              className="inline-flex items-center gap-1.5 border border-[#A88A36] bg-[#FFFFFF] px-3 py-1.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#10291F] hover:bg-[#A88A36]/15"
            >
              <Sparkles className="h-3.5 w-3.5 text-[#A88A36]" />
              <span>Auto-Generate ID & Password</span>
            </button>
          ) : null}
        </div>

        {creationMode === 'credentials' ? (
          <form onSubmit={handleCreateCredentialsAccount} className="space-y-5 p-6">
            <div className="flex items-center gap-2">
              <UserPlus className="h-4 w-4 text-[#A88A36]" />
              <h3 className="font-serif text-lg text-[#10291F]">
                Create Staff Account with Self-Generated User ID & Password
              </h3>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div>
                <label className="font-semibold text-[#173D32]">Full Name *</label>
                <input
                  type="text"
                  required
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  placeholder="Reservations Manager"
                  className="mt-1 w-full border border-[#173D32]/20 px-3 py-2 text-xs text-[#10291F] focus:border-[#A88A36] focus:outline-none"
                />
              </div>

              <div>
                <label className="font-semibold text-[#173D32]">Role Preset</label>
                <select
                  value={role}
                  onChange={(e) => handleRolePreset(e.target.value as AdminRole)}
                  className="mt-1 w-full border border-[#173D32]/20 bg-[#FFFFFF] px-3 py-2 text-xs text-[#10291F] focus:border-[#A88A36] focus:outline-none"
                >
                  <option value="SUPER_ADMIN">Super Admin</option>
                  <option value="ADMIN">Admin</option>
                  <option value="EDITOR">Editor</option>
                  <option value="BOOKING_MANAGER">Booking Manager</option>
                </select>
              </div>

              <div>
                <div className="flex items-center justify-between">
                  <label className="font-semibold text-[#173D32]">Staff User ID *</label>
                  <button
                    type="button"
                    onClick={handleRegenerateId}
                    className="inline-flex items-center gap-1 text-[10.5px] font-semibold uppercase tracking-[0.1em] text-[#A88A36] hover:text-[#10291F]"
                  >
                    <RefreshCw className="h-3 w-3" />
                    <span>Generate ID</span>
                  </button>
                </div>
                <div className="mt-1 flex">
                  <input
                    type="text"
                    required
                    value={staffUserId}
                    onChange={(e) => setStaffUserId(sanitizeStaffUserId(e.target.value))}
                    placeholder="SR-ED-4821"
                    className="w-full border border-[#173D32]/20 px-3 py-2 font-mono text-xs uppercase tracking-wider text-[#10291F] focus:border-[#A88A36] focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => void copyText('form-id', staffUserId)}
                    title="Copy User ID"
                    className="border border-l-0 border-[#173D32]/20 bg-[#F8F6EF] px-2.5 text-[#173D32] hover:bg-[#173D32] hover:text-[#FFFFFF]"
                  >
                    {copiedKey === 'form-id' ? (
                      <Check className="h-3.5 w-3.5" />
                    ) : (
                      <Copy className="h-3.5 w-3.5" />
                    )}
                  </button>
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between">
                  <label className="font-semibold text-[#173D32]">Password *</label>
                  <button
                    type="button"
                    onClick={handleRegeneratePassword}
                    className="inline-flex items-center gap-1 text-[10.5px] font-semibold uppercase tracking-[0.1em] text-[#A88A36] hover:text-[#10291F]"
                  >
                    <RefreshCw className="h-3 w-3" />
                    <span>Generate PW</span>
                  </button>
                </div>
                <div className="mt-1 flex">
                  <div className="relative flex-1">
                    <input
                      type={showPassword ? 'text' : 'password'}
                      required
                      minLength={6}
                      value={generatedPassword}
                      onChange={(e) => setGeneratedPassword(e.target.value)}
                      placeholder="Password (6+ chars; strong recommended)"
                      className="w-full border border-[#173D32]/20 py-2 pl-3 pr-8 font-mono text-xs text-[#10291F] focus:border-[#A88A36] focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                      className="absolute right-2 top-1/2 -translate-y-1/2 text-[#173D32]/60 hover:text-[#10291F]"
                    >
                      {showPassword ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={() => void copyText('form-pw', generatedPassword)}
                    title="Copy Password"
                    className="border border-l-0 border-[#173D32]/20 bg-[#F8F6EF] px-2.5 text-[#173D32] hover:bg-[#173D32] hover:text-[#FFFFFF]"
                  >
                    {copiedKey === 'form-pw' ? (
                      <Check className="h-3.5 w-3.5" />
                    ) : (
                      <Copy className="h-3.5 w-3.5" />
                    )}
                  </button>
                </div>
              </div>
            </div>

            <div>
              <p className="font-semibold uppercase tracking-[0.14em] text-[#A88A36]">
                Granular Module Permissions
              </p>
              <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-4">
                {PERM_LABELS.map((item) => (
                  <label
                    key={item.key}
                    className="flex items-center gap-2 border border-[#173D32]/12 bg-[#F8F6EF]/50 px-2.5 py-2"
                  >
                    <input
                      type="checkbox"
                      checked={Boolean(permissions[item.key])}
                      onChange={(e) =>
                        setPermissions({ ...permissions, [item.key]: e.target.checked })
                      }
                    />
                    <span>{item.label}</span>
                  </label>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <p className="text-[11px] text-[#292B28]/65">
                Staff will sign in immediately at <span className="font-mono text-[#173D32]">/admin/login</span> using User ID <span className="font-mono font-semibold text-[#10291F]">{staffUserId || 'SR-XX-0000'}</span> and this password.
              </p>
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center gap-2 bg-[#173D32] px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#FFFFFF] hover:bg-[#10291F] disabled:opacity-60"
              >
                <Shield className="h-3.5 w-3.5 text-[#DFC57B]" />
                <span>{submitting ? 'Creating Account...' : 'Create User ID & Password'}</span>
              </button>
            </div>
          </form>
        ) : (
          <form onSubmit={handleInviteStaff} className="space-y-5 p-6">
            <div className="flex items-center gap-2">
              <Mail className="h-4 w-4 text-[#A88A36]" />
              <h3 className="font-serif text-lg text-[#10291F]">
                Authorize Staff Member via Google Account Email
              </h3>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div>
                <label className="font-semibold text-[#173D32]">Verified Google Email *</label>
                <input
                  type="email"
                  required
                  value={inviteEmail}
                  onChange={(e) => setInviteEmail(e.target.value)}
                  placeholder="manager@sambodhiretreat.com"
                  className="mt-1 w-full border border-[#173D32]/20 px-3 py-2 text-xs text-[#10291F] focus:border-[#A88A36] focus:outline-none"
                />
              </div>
              <div>
                <label className="font-semibold text-[#173D32]">Full Name *</label>
                <input
                  type="text"
                  required
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  placeholder="Reservations Manager"
                  className="mt-1 w-full border border-[#173D32]/20 px-3 py-2 text-xs text-[#10291F] focus:border-[#A88A36] focus:outline-none"
                />
              </div>
              <div>
                <label className="font-semibold text-[#173D32]">Role Preset</label>
                <select
                  value={role}
                  onChange={(e) => handleRolePreset(e.target.value as AdminRole)}
                  className="mt-1 w-full border border-[#173D32]/20 bg-[#FFFFFF] px-3 py-2 text-xs text-[#10291F] focus:border-[#A88A36] focus:outline-none"
                >
                  <option value="SUPER_ADMIN">Super Admin</option>
                  <option value="ADMIN">Admin</option>
                  <option value="EDITOR">Editor</option>
                  <option value="BOOKING_MANAGER">Booking Manager</option>
                </select>
              </div>
            </div>

            <div>
              <p className="font-semibold uppercase tracking-[0.14em] text-[#A88A36]">
                Granular Module Permissions
              </p>
              <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-4">
                {PERM_LABELS.map((item) => (
                  <label
                    key={item.key}
                    className="flex items-center gap-2 border border-[#173D32]/12 bg-[#F8F6EF]/50 px-2.5 py-2"
                  >
                    <input
                      type="checkbox"
                      checked={Boolean(permissions[item.key])}
                      onChange={(e) =>
                        setPermissions({ ...permissions, [item.key]: e.target.checked })
                      }
                    />
                    <span>{item.label}</span>
                  </label>
                ))}
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-2 bg-[#173D32] px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#FFFFFF] hover:bg-[#10291F] disabled:opacity-60"
            >
              <Shield className="h-3.5 w-3.5 text-[#DFC57B]" />
              <span>{submitting ? 'Authorizing...' : 'Authorize Google Staff Email'}</span>
            </button>
          </form>
        )}
      </div>

      {/* Active & Deactivated Staff Accounts */}
      <div className="overflow-x-auto border border-[#173D32]/12 bg-[#FFFFFF]">
        <div className="border-b border-[#173D32]/12 px-5 py-3.5">
          <h3 className="font-serif text-lg text-[#10291F]">
            Registered Staff Accounts ({users.length})
          </h3>
        </div>
        <table className="w-full min-w-[780px] text-left text-xs">
          <thead className="border-b border-[#173D32]/12 bg-[#F8F6EF] text-[10.5px] uppercase tracking-[0.14em] text-[#173D32]">
            <tr>
              <th className="px-4 py-3">Staff Member</th>
              <th className="px-4 py-3">User ID</th>
              <th className="px-4 py-3">Role</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Last Login</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#173D32]/10">
            {loading ? (
              <tr>
                <td colSpan={6} className="px-4 py-8 text-center text-[#292B28]/60">
                  Loading accounts...
                </td>
              </tr>
            ) : (
              users.map((u) => {
                const isSelf = u.uid === user?.uid;
                const isInternalUserIdAccount = u.email.endsWith(`@${STAFF_ID_DOMAIN}`);
                return (
                  <tr key={u.uid}>
                    <td className="px-4 py-3">
                      <p className="font-medium text-[#10291F]">
                        {u.displayName} {isSelf ? '(You)' : ''}
                      </p>
                      <p className="text-[11px] text-[#292B28]/65">
                        {isInternalUserIdAccount ? 'User ID & Password Login' : u.email}
                      </p>
                    </td>
                    <td className="px-4 py-3">
                      {u.userId ? (
                        <div className="inline-flex items-center gap-1.5 border border-[#A88A36]/35 bg-[#F8F6EF] px-2.5 py-1 font-mono text-[11px] font-semibold text-[#10291F]">
                          <span>{u.userId}</span>
                          <button
                            type="button"
                            onClick={() => void copyText(`row-${u.uid}`, u.userId ?? '')}
                            title="Copy User ID"
                            className="text-[#A88A36] hover:text-[#10291F]"
                          >
                            {copiedKey === `row-${u.uid}` ? (
                              <Check className="h-3 w-3" />
                            ) : (
                              <Copy className="h-3 w-3" />
                            )}
                          </button>
                        </div>
                      ) : (
                        <span className="text-[11px] text-[#292B28]/45">Google Auth</span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <select
                        disabled={isSelf}
                        value={u.role}
                        onChange={(e) => void changeUserRole(u, e.target.value as AdminRole)}
                        className="border border-[#173D32]/20 bg-[#F8F6EF] px-2.5 py-1 text-xs disabled:opacity-60"
                      >
                        <option value="SUPER_ADMIN">Super Admin</option>
                        <option value="ADMIN">Admin</option>
                        <option value="EDITOR">Editor</option>
                        <option value="BOOKING_MANAGER">Booking Manager</option>
                      </select>
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`border px-2 py-0.5 text-[10px] font-semibold uppercase ${
                          u.active
                            ? 'border-[#173D32]/25 bg-[#F8F6EF] text-[#173D32]'
                            : 'border-red-200 bg-red-50 text-red-800'
                        }`}
                      >
                        {u.active ? 'Active' : 'Deactivated'}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-[11px] text-[#292B28]/65">
                      {u.lastLoginAt ? u.lastLoginAt.toDate().toLocaleString() : '—'}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-end gap-1.5">
                        {!isInternalUserIdAccount ? (
                          <button
                            type="button"
                            onClick={() => void handleSendReset(u.email)}
                            title="Send password reset email"
                            className="inline-flex items-center gap-1 border border-[#173D32]/20 px-2.5 py-1 text-[11px] text-[#173D32]"
                          >
                            <KeyRound className="h-3 w-3" />
                            <span>Reset PW</span>
                          </button>
                        ) : null}
                        {!isSelf ? (
                          <button
                            type="button"
                            onClick={() => void toggleUserActive(u)}
                            className={`inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-medium ${
                              u.active
                                ? 'border border-red-200 text-red-700 hover:bg-red-50'
                                : 'bg-[#173D32] text-[#FFFFFF]'
                            }`}
                          >
                            {u.active ? (
                              <>
                                <UserX className="h-3 w-3" />
                                <span>Deactivate</span>
                              </>
                            ) : (
                              <>
                                <UserCheck className="h-3 w-3" />
                                <span>Activate</span>
                              </>
                            )}
                          </button>
                        ) : null}
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Pending / Pre-Authorized Invites */}
      {invites.length > 0 ? (
        <div className="border border-[#173D32]/12 bg-[#FFFFFF] p-5">
          <h3 className="font-serif text-lg text-[#10291F]">
            Pre-Authorized Google Staff Invitations ({invites.length})
          </h3>
          <ul className="mt-3 divide-y divide-[#173D32]/10">
            {invites.map((inv) => (
              <li key={inv.id} className="flex items-center justify-between gap-3 py-2.5">
                <div>
                  <p className="font-medium text-[#10291F]">
                    {inv.displayName} · <span className="text-[#292B28]/70">{inv.email}</span>
                  </p>
                  <p className="text-[11px] text-[#A88A36]">{inv.role}</p>
                </div>
                <button
                  type="button"
                  onClick={() => void revokeInvite(inv)}
                  className="inline-flex items-center gap-1 border border-red-200 px-2.5 py-1 text-[11px] text-red-700 hover:bg-red-50"
                >
                  <Trash2 className="h-3 w-3" />
                  <span>Revoke</span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </div>
  );
};
