import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  EmailAuthProvider,
  multiFactor,
  reauthenticateWithCredential,
  updatePassword,
} from 'firebase/auth';
import { doc, serverTimestamp, updateDoc } from 'firebase/firestore';
import {
  AlertTriangle,
  CheckCircle2,
  Eye,
  EyeOff,
  History,
  KeyRound,
  Laptop,
  Lock,
  LogOut,
  Mail,
  RefreshCw,
  Send,
  ShieldAlert,
  ShieldCheck,
  Smartphone,
  UserCog,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { db } from '../../lib/firebase';
import { AdminSessionRecord, SecurityLogRecord } from '../../types/cms';
import {
  EmailConfigStatus,
  checkUserIdAvailability,
  claimUserIdAlias,
  evaluatePasswordStrength,
  fetchEmailConfigStatus,
  fetchRecentSecurityLogs,
  listMyAdminSessions,
  logSecurityEvent,
  revokeAdminSession,
  revokeAllAdminSessions,
  revokeOtherAdminSessions,
  sendSecurityEmailNotification,
  sendTestSecurityEmail,
} from '../../services/securityService';

type ConfirmState =
  | null
  | { type: 'userId'; nextUserId: string; currentPassword: string }
  | { type: 'password'; currentPassword: string; nextPassword: string }
  | { type: 'logoutAll' };

type LogFilter = 'all' | 'logins' | 'failed' | 'changes' | 'sessions';

export const AccountSecurityModule: React.FC = () => {
  const {
    user,
    profile,
    isSuperAdmin,
    can,
    currentSessionId,
    deviceInfo,
    refreshProfile,
    logout,
  } = useAuth();

  const hasPasswordProvider = useMemo(
    () => Boolean(user?.providerData?.some((p) => p.providerId === 'password')),
    [user],
  );

  // Real Firebase MFA inspection
  const mfaInfo = useMemo(() => {
    if (!user) return { supported: false, count: 0, labels: [] as string[] };
    try {
      const enrolled = multiFactor(user).enrolledFactors ?? [];
      return {
        supported: true,
        count: enrolled.length,
        labels: enrolled.map((f) => f.displayName || f.factorId),
      };
    } catch {
      return { supported: false, count: 0, labels: [] as string[] };
    }
  }, [user]);

  const [emailStatus, setEmailStatus] = useState<EmailConfigStatus | null>(null);
  const [testingEmail, setTestingEmail] = useState(false);
  const [testEmailResult, setTestEmailResult] = useState<{ ok: boolean; message: string } | null>(null);

  // Global module banner
  const [banner, setBanner] = useState<{ tone: 'ok' | 'warn' | 'err'; text: string } | null>(null);
  const [confirmState, setConfirmState] = useState<ConfirmState>(null);

  // Change User ID
  const [newUserId, setNewUserId] = useState('');
  const [uidCurrentPassword, setUidCurrentPassword] = useState('');
  const [uidAvailability, setUidAvailability] = useState<{ checked: boolean; available: boolean; message: string } | null>(null);
  const [uidBusy, setUidBusy] = useState(false);

  // Change Password
  const [pwCurrent, setPwCurrent] = useState('');
  const [pwNew, setPwNew] = useState('');
  const [pwConfirm, setPwConfirm] = useState('');
  const [showPwFields, setShowPwFields] = useState(false);
  const [pwBusy, setPwBusy] = useState(false);
  const pwStrength = evaluatePasswordStrength(pwNew);

  // Notification Email & Alert Toggle
  const [notifEmail, setNotifEmail] = useState(profile?.notificationEmail ?? '');
  const [alertsEnabled, setAlertsEnabled] = useState(profile?.securityAlertsEnabled !== false);
  const [savingNotif, setSavingNotif] = useState(false);

  // Sessions & Security Logs
  const [sessions, setSessions] = useState<AdminSessionRecord[]>([]);
  const [logs, setLogs] = useState<SecurityLogRecord[]>([]);
  const [loadingActivity, setLoadingActivity] = useState(true);
  const [revokingId, setRevokingId] = useState<string | null>(null);
  const [logFilter, setLogFilter] = useState<LogFilter>('all');

  useEffect(() => {
    setNotifEmail(profile?.notificationEmail ?? '');
    setAlertsEnabled(profile?.securityAlertsEnabled !== false);
  }, [profile?.notificationEmail, profile?.securityAlertsEnabled]);

  const loadSecurityData = useCallback(async () => {
    if (!user || !profile) return;
    setLoadingActivity(true);
    try {
      const canViewAllLogs = isSuperAdmin || profile.role === 'ADMIN' || can('logs');
      const [status, sessionList, logList] = await Promise.all([
        fetchEmailConfigStatus(),
        listMyAdminSessions(user.uid, isSuperAdmin),
        fetchRecentSecurityLogs(user.uid, canViewAllLogs, 50),
      ]);
      setEmailStatus(status);
      setSessions(sessionList);
      setLogs(logList);
    } finally {
      setLoadingActivity(false);
    }
  }, [can, isSuperAdmin, profile, user]);

  useEffect(() => {
    void loadSecurityData();
  }, [loadSecurityData]);

  const handleSendTestAlert = async () => {
    setTestingEmail(true);
    setTestEmailResult(null);
    const res = await sendTestSecurityEmail(notifEmail.trim() || undefined);
    setTestingEmail(false);
    if (res.sent) {
      setTestEmailResult({ ok: true, message: 'Test security alert dispatched successfully via Resend.' });
    } else if (!res.configured) {
      setTestEmailResult({
        ok: false,
        message: 'Email service is not configured yet. Add real RESEND_API_KEY, ADMIN_NOTIFICATION_EMAIL, and EMAIL_FROM values in environment secrets.',
      });
    } else {
      setTestEmailResult({ ok: false, message: res.error || res.reason || 'Failed to deliver test alert.' });
    }
  };

  const handleCheckAvailability = async () => {
    if (!user) return;
    const candidate = newUserId.trim();
    const res = await checkUserIdAvailability(candidate, user.uid);
    setUidAvailability({
      checked: true,
      available: res.available,
      message: res.available
        ? `"${candidate}" is available and ready to claim.`
        : res.reason || 'Unavailable.',
    });
  };

  const handleRequestUserIdChange = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !hasPasswordProvider) return;
    setBanner(null);

    const candidate = newUserId.trim();
    const check = await checkUserIdAvailability(candidate, user.uid);
    if (!check.available) {
      setUidAvailability({ checked: true, available: false, message: check.reason || 'Unavailable.' });
      return;
    }
    if (!uidCurrentPassword) {
      setBanner({ tone: 'err', text: 'Please enter your current password to verify your identity.' });
      return;
    }

    setConfirmState({ type: 'userId', nextUserId: candidate, currentPassword: uidCurrentPassword });
  };

  const executeUserIdChange = async (nextUserId: string, currentPassword: string) => {
    if (!user || !user.email || !profile) return;
    setUidBusy(true);
    setBanner(null);
    try {
      const cred = EmailAuthProvider.credential(user.email, currentPassword);
      await reauthenticateWithCredential(user, cred);

      const oldUserId = profile.userId || '';
      await claimUserIdAlias({
        uid: user.uid,
        newUserId: nextUserId,
        oldUserId,
        authEmail: user.email,
      });

      await updateDoc(doc(db, 'adminUsers', user.uid), {
        userId: nextUserId,
        userIdUpdatedAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });

      await logSecurityEvent({
        actorRole: profile.role,
        actorUserId: nextUserId,
        eventType: 'USER_ID_CHANGED',
        severity: 'warning',
        summary: `Admin User ID changed from "${oldUserId || '(none)'}" to "${nextUserId}".`,
        sessionInfo: deviceInfo ?? undefined,
      });

      const mailRes = await sendSecurityEmailNotification({
        eventType: 'USER_ID_CHANGED',
        actorDisplay: `${profile.displayName} (${nextUserId})`,
        recipientEmail: notifEmail.trim() || undefined,
        summary: `Your Sambodhi Retreat Admin User ID was updated from "${oldUserId || 'default'}" to "${nextUserId}".`,
      });

      setNewUserId('');
      setUidCurrentPassword('');
      setUidAvailability(null);
      await refreshProfile();
      await loadSecurityData();
      setBanner({
        tone: mailRes.sent ? 'ok' : 'warn',
        text: mailRes.sent
          ? `User ID updated to "${nextUserId}" and security notification email sent.`
          : `User ID updated to "${nextUserId}". (Email alert skipped: Resend is not configured.)`,
      });
    } catch (err: unknown) {
      const code = (err as { code?: string })?.code ?? '';
      if (code === 'auth/wrong-password' || code === 'auth/invalid-credential') {
        setBanner({ tone: 'err', text: 'Current password is incorrect. User ID was not changed.' });
      } else {
        setBanner({ tone: 'err', text: err instanceof Error ? err.message : 'Unable to update User ID.' });
      }
    } finally {
      setUidBusy(false);
    }
  };

  const handleRequestPasswordChange = (e: React.FormEvent) => {
    e.preventDefault();
    setBanner(null);
    if (!pwCurrent) {
      setBanner({ tone: 'err', text: 'Enter your current password.' });
      return;
    }
    if (!pwStrength.valid) {
      setBanner({ tone: 'err', text: 'New password must meet all 12-character strength requirements.' });
      return;
    }
    if (pwNew !== pwConfirm) {
      setBanner({ tone: 'err', text: 'New password and confirmation password do not match.' });
      return;
    }
    setConfirmState({ type: 'password', currentPassword: pwCurrent, nextPassword: pwNew });
  };

  const executePasswordChange = async (currentPassword: string, nextPassword: string) => {
    if (!user || !user.email || !profile) return;
    setPwBusy(true);
    setBanner(null);
    try {
      const cred = EmailAuthProvider.credential(user.email, currentPassword);
      await reauthenticateWithCredential(user, cred);
      await updatePassword(user, nextPassword);

      const revokedCount = await revokeOtherAdminSessions(user.uid, currentSessionId);

      // Update invalidation timestamp slightly before current session or track other sessions revoked
      await updateDoc(doc(db, 'adminUsers', user.uid), {
        updatedAt: serverTimestamp(),
      });

      await logSecurityEvent({
        actorRole: profile.role,
        actorUserId: profile.userId,
        eventType: 'PASSWORD_CHANGED',
        severity: 'warning',
        summary: `Administrator password updated securely. ${revokedCount} other active session(s) revoked.`,
        sessionInfo: deviceInfo ?? undefined,
      });

      const mailRes = await sendSecurityEmailNotification({
        eventType: 'PASSWORD_CHANGED',
        actorDisplay: profile.userId ? `${profile.displayName} (${profile.userId})` : profile.displayName,
        recipientEmail: notifEmail.trim() || undefined,
        summary: `Your Sambodhi Retreat Admin password was changed securely. ${revokedCount} other session(s) were revoked. No password is ever included in emails.`,
      });

      setPwCurrent('');
      setPwNew('');
      setPwConfirm('');
      await loadSecurityData();
      setBanner({
        tone: mailRes.sent ? 'ok' : 'warn',
        text: mailRes.sent
          ? `Password updated, ${revokedCount} other session(s) revoked, and security alert sent.`
          : `Password updated and ${revokedCount} other session(s) revoked. (Email alert skipped: Resend is not configured.)`,
      });
    } catch (err: unknown) {
      const code = (err as { code?: string })?.code ?? '';
      if (code === 'auth/wrong-password' || code === 'auth/invalid-credential') {
        setBanner({ tone: 'err', text: 'Current password is incorrect. Password was not changed.' });
      } else {
        setBanner({ tone: 'err', text: err instanceof Error ? err.message : 'Unable to change password.' });
      }
    } finally {
      setPwBusy(false);
    }
  };

  const handleSaveNotifications = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !profile) return;
    setSavingNotif(true);
    setBanner(null);
    const trimmed = notifEmail.trim();
    if (trimmed && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(trimmed)) {
      setBanner({ tone: 'err', text: 'Please enter a valid notification email address.' });
      setSavingNotif(false);
      return;
    }

    try {
      await updateDoc(doc(db, 'adminUsers', user.uid), {
        notificationEmail: trimmed,
        securityAlertsEnabled: alertsEnabled,
        updatedAt: serverTimestamp(),
      });

      await logSecurityEvent({
        actorRole: profile.role,
        actorUserId: profile.userId,
        eventType: 'SECURITY_SETTINGS_CHANGED',
        severity: 'info',
        summary: `Security alert preferences updated (alerts ${alertsEnabled ? 'enabled' : 'disabled'}).`,
        sessionInfo: deviceInfo ?? undefined,
      });

      const mailRes = await sendSecurityEmailNotification({
        eventType: 'SECURITY_SETTINGS_CHANGED',
        actorDisplay: profile.displayName,
        recipientEmail: trimmed || undefined,
        summary: `Account security notification preferences were updated (alerts ${alertsEnabled ? 'enabled' : 'disabled'}).`,
      });

      await refreshProfile();
      await loadSecurityData();
      setBanner({
        tone: mailRes.sent ? 'ok' : 'warn',
        text: mailRes.sent
          ? 'Notification preferences saved and confirmation alert sent.'
          : 'Notification preferences saved. (Email alert skipped: Resend is not configured.)',
      });
    } catch (err) {
      setBanner({ tone: 'err', text: err instanceof Error ? err.message : 'Unable to save preferences.' });
    } finally {
      setSavingNotif(false);
    }
  };

  const handleRevokeSession = async (session: AdminSessionRecord) => {
    if (!profile) return;
    setRevokingId(session.id);
    try {
      await revokeAdminSession(session.id);
      await logSecurityEvent({
        actorRole: profile.role,
        actorUserId: profile.userId,
        eventType: 'SESSION_TERMINATED',
        severity: 'warning',
        summary: `Revoked session on ${session.deviceLabel} (${session.browser}, IP ${session.ipAddress}).`,
        sessionInfo: deviceInfo ?? undefined,
      });
      if (session.sessionId === currentSessionId) {
        await logout({ reason: 'Current session was terminated.' });
        return;
      }
      await loadSecurityData();
      setBanner({ tone: 'ok', text: `Session on ${session.deviceLabel} (${session.browser}) has been revoked.` });
    } finally {
      setRevokingId(null);
    }
  };

  const executeLogoutAllDevices = async () => {
    if (!user || !profile) return;
    setBanner(null);
    try {
      await revokeAllAdminSessions(user.uid);
      await updateDoc(doc(db, 'adminUsers', user.uid), {
        sessionsInvalidatedAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      await logSecurityEvent({
        actorRole: profile.role,
        actorUserId: profile.userId,
        eventType: 'SESSION_TERMINATED',
        severity: 'critical',
        summary: 'Administrator initiated global sign-out across all active devices.',
        sessionInfo: deviceInfo ?? undefined,
      });
      await sendSecurityEmailNotification({
        eventType: 'SESSION_TERMINATED',
        actorDisplay: profile.displayName,
        recipientEmail: notifEmail.trim() || undefined,
        summary: 'All active administrator sessions were terminated via "Logout From All Devices".',
      });
      await logout({ reason: 'Signed out from all devices securely.' });
    } catch (err) {
      setBanner({ tone: 'err', text: err instanceof Error ? err.message : 'Unable to revoke all sessions.' });
    }
  };

  const filteredLogs = useMemo(() => {
    return logs.filter((log) => {
      if (logFilter === 'all') return true;
      if (logFilter === 'logins') return log.eventType === 'LOGIN_SUCCESS' || log.eventType === 'NEW_DEVICE_LOGIN';
      if (logFilter === 'failed') return log.eventType === 'FAILED_LOGIN';
      if (logFilter === 'changes') {
        return (
          log.eventType === 'USER_ID_CHANGED' ||
          log.eventType === 'PASSWORD_CHANGED' ||
          log.eventType === 'PASSWORD_RESET_SUCCESS' ||
          log.eventType === 'SECURITY_SETTINGS_CHANGED' ||
          log.eventType === 'ADMIN_ACCOUNT_CREATED'
        );
      }
      if (logFilter === 'sessions') return log.eventType === 'SESSION_TERMINATED';
      return true;
    });
  }, [logFilter, logs]);

  if (!user || !profile) return null;

  return (
    <div className="space-y-6 text-xs">
      {/* Inline Confirmation Dialog */}
      {confirmState ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#10291F]/65 p-4 backdrop-blur-[2px]">
          <div className="w-full max-w-md border border-[#A88A36]/45 bg-[#F8F6EF] p-6 text-[#292B28] shadow-2xl">
            <div className="flex items-start gap-3">
              <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-[#A88A36]" />
              <div>
                <h3 className="font-serif text-lg text-[#10291F]">
                  {confirmState.type === 'userId'
                    ? 'Confirm User ID Change'
                    : confirmState.type === 'password'
                      ? 'Confirm Password Change'
                      : 'Sign Out From All Devices?'}
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-[#292B28]/75">
                  {confirmState.type === 'userId'
                    ? `Your login User ID will change to "${confirmState.nextUserId}". A security notification email will be sent automatically.`
                    : confirmState.type === 'password'
                      ? 'Your password will be updated immediately and all other active sessions will be revoked. A security alert email will be sent.'
                      : 'Every active admin session across all browsers and devices — including this one — will be terminated immediately.'}
                </p>
              </div>
            </div>
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setConfirmState(null)}
                className="border border-[#173D32]/25 bg-[#FFFFFF] px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#173D32]"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  const pending = confirmState;
                  setConfirmState(null);
                  if (pending.type === 'userId') {
                    void executeUserIdChange(pending.nextUserId, pending.currentPassword);
                  } else if (pending.type === 'password') {
                    void executePasswordChange(pending.currentPassword, pending.nextPassword);
                  } else {
                    void executeLogoutAllDevices();
                  }
                }}
                className="bg-[#173D32] px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#FFFFFF] hover:bg-[#10291F]"
              >
                Confirm & Proceed
              </button>
            </div>
          </div>
        </div>
      ) : null}

      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-serif text-2xl text-[#10291F]">Account Security</h2>
          <p className="text-xs text-[#292B28]/65">
            Manage credentials, Resend security alerts, 2FA status, active devices, and recent security activity.
          </p>
        </div>
        <button
          type="button"
          onClick={() => void loadSecurityData()}
          className="inline-flex items-center gap-1.5 border border-[#173D32]/20 bg-[#FFFFFF] px-3.5 py-2 text-xs text-[#173D32] hover:border-[#173D32]"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${loadingActivity ? 'animate-spin' : ''}`} />
          <span>Refresh Security Status</span>
        </button>
      </div>

      {banner ? (
        <div
          className={`flex items-start gap-2.5 border px-4 py-3 text-xs ${
            banner.tone === 'ok'
              ? 'border-emerald-300 bg-emerald-50 text-emerald-950'
              : banner.tone === 'warn'
                ? 'border-amber-300 bg-amber-50 text-amber-950'
                : 'border-red-300 bg-red-50 text-red-950'
          }`}
        >
          {banner.tone === 'ok' ? (
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700" />
          ) : (
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
          )}
          <span>{banner.text}</span>
        </div>
      ) : null}

      {/* Email Notification Service Status Card */}
      <div className="border border-[#A88A36]/35 bg-[#FFFFFF] p-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-start gap-3">
            {emailStatus?.configured ? (
              <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-emerald-700" />
            ) : (
              <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-amber-700" />
            )}
            <div>
              <p className="font-semibold text-[#10291F]">
                Resend Email Security Alerts:{' '}
                <span className={emailStatus?.configured ? 'text-emerald-700' : 'text-amber-700'}>
                  {emailStatus?.configured ? 'Configured & Ready' : 'Configuration Required'}
                </span>
              </p>
              {emailStatus?.configured ? (
                <p className="mt-1 text-[#292B28]/70">
                  Sending from <span className="font-mono">{emailStatus.senderEmail}</span> to{' '}
                  <span className="font-mono">{emailStatus.defaultRecipientMasked}</span> (or your override below).
                </p>
              ) : (
                <p className="mt-1 leading-relaxed text-[#292B28]/70">
                  {emailStatus?.placeholderDetected
                    ? 'A placeholder RESEND_API_KEY was detected (re_xxxx...). '
                    : 'Missing server secrets: '}
                  {emailStatus?.missingVars?.length
                    ? emailStatus.missingVars.join(', ')
                    : 'RESEND_API_KEY, ADMIN_NOTIFICATION_EMAIL, EMAIL_FROM'}
                  . Set real values in your server environment / AI Studio Secrets to enable live email delivery.
                </p>
              )}
            </div>
          </div>

          <button
            type="button"
            disabled={testingEmail}
            onClick={() => void handleSendTestAlert()}
            className="inline-flex items-center gap-1.5 border border-[#173D32] bg-[#173D32] px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#FFFFFF] hover:bg-[#10291F] disabled:opacity-60"
          >
            <Send className="h-3.5 w-3.5 text-[#DFC57B]" />
            <span>{testingEmail ? 'Sending...' : 'Send Test Security Alert'}</span>
          </button>
        </div>

        {testEmailResult ? (
          <p
            className={`mt-3 border-t border-[#173D32]/10 pt-2.5 text-[11.5px] ${
              testEmailResult.ok ? 'text-emerald-800' : 'text-amber-900'
            }`}
          >
            {testEmailResult.message}
          </p>
        ) : null}
      </div>

      {/* Main Grid: Credentials & Notification Preferences */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        {/* 1. Change Admin User ID */}
        <form onSubmit={handleRequestUserIdChange} className="space-y-4 border border-[#173D32]/12 bg-[#FFFFFF] p-6">
          <div className="flex items-center gap-2 border-b border-[#173D32]/10 pb-3">
            <UserCog className="h-4 w-4 text-[#A88A36]" />
            <div>
              <h3 className="font-serif text-lg text-[#10291F]">Change Admin User ID</h3>
              <p className="text-[11px] text-[#292B28]/65">
                Current User ID:{' '}
                <span className="font-mono font-semibold text-[#173D32]">
                  {profile.userId || '(Not assigned — email sign-in)'}
                </span>
              </p>
            </div>
          </div>

          {!hasPasswordProvider ? (
            <p className="border border-[#173D32]/12 bg-[#F8F6EF] p-3.5 text-[11.5px] leading-relaxed text-[#292B28]/75">
              You are currently signed in via Google SSO without an Email/Password credential. Password-verified User ID changes apply to User ID / Email+Password accounts.
            </p>
          ) : (
            <>
              <div>
                <label className="font-semibold text-[#173D32]">New User ID</label>
                <div className="mt-1 flex gap-2">
                  <input
                    type="text"
                    required
                    value={newUserId}
                    onChange={(e) => {
                      setNewUserId(e.target.value);
                      setUidAvailability(null);
                    }}
                    placeholder="e.g. SR-GM-2026"
                    className="flex-1 border border-[#173D32]/20 px-3 py-2 font-mono text-xs"
                  />
                  <button
                    type="button"
                    onClick={() => void handleCheckAvailability()}
                    className="border border-[#173D32]/25 bg-[#F8F6EF] px-3 py-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#173D32] hover:bg-[#173D32] hover:text-[#FFFFFF]"
                  >
                    Check
                  </button>
                </div>
                {uidAvailability ? (
                  <p
                    className={`mt-1 text-[11px] ${
                      uidAvailability.available ? 'text-emerald-700' : 'text-red-700'
                    }`}
                  >
                    {uidAvailability.message}
                  </p>
                ) : null}
              </div>

              <div>
                <label className="font-semibold text-[#173D32]">Verify Current Password</label>
                <input
                  type="password"
                  required
                  autoComplete="current-password"
                  value={uidCurrentPassword}
                  onChange={(e) => setUidCurrentPassword(e.target.value)}
                  className="mt-1 w-full border border-[#173D32]/20 px-3 py-2 text-xs"
                />
              </div>

              <button
                type="submit"
                disabled={uidBusy}
                className="inline-flex items-center gap-1.5 bg-[#173D32] px-4 py-2.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#FFFFFF] hover:bg-[#10291F] disabled:opacity-60"
              >
                <KeyRound className="h-3.5 w-3.5 text-[#DFC57B]" />
                <span>{uidBusy ? 'Updating...' : 'Update User ID'}</span>
              </button>
            </>
          )}
        </form>

        {/* 2. Change Admin Password */}
        <form onSubmit={handleRequestPasswordChange} className="space-y-4 border border-[#173D32]/12 bg-[#FFFFFF] p-6">
          <div className="flex items-center justify-between border-b border-[#173D32]/10 pb-3">
            <div className="flex items-center gap-2">
              <Lock className="h-4 w-4 text-[#A88A36]" />
              <div>
                <h3 className="font-serif text-lg text-[#10291F]">Change Admin Password</h3>
                <p className="text-[11px] text-[#292B28]/65">
                  Requires 12+ characters & automatically revokes other active sessions.
                </p>
              </div>
            </div>
            {hasPasswordProvider ? (
              <button
                type="button"
                onClick={() => setShowPwFields((prev) => !prev)}
                className="text-[#173D32]/60 hover:text-[#10291F]"
                aria-label={showPwFields ? 'Hide passwords' : 'Show passwords'}
              >
                {showPwFields ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            ) : null}
          </div>

          {!hasPasswordProvider ? (
            <p className="border border-[#173D32]/12 bg-[#F8F6EF] p-3.5 text-[11.5px] leading-relaxed text-[#292B28]/75">
              This session uses Google Sign-In. Manage your password directly inside your Google Account security settings.
            </p>
          ) : (
            <>
              <div>
                <label className="font-semibold text-[#173D32]">Current Password</label>
                <input
                  type={showPwFields ? 'text' : 'password'}
                  required
                  autoComplete="current-password"
                  value={pwCurrent}
                  onChange={(e) => setPwCurrent(e.target.value)}
                  className="mt-1 w-full border border-[#173D32]/20 px-3 py-2 text-xs"
                />
              </div>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="font-semibold text-[#173D32]">New Password</label>
                  <input
                    type={showPwFields ? 'text' : 'password'}
                    required
                    autoComplete="new-password"
                    value={pwNew}
                    onChange={(e) => setPwNew(e.target.value)}
                    className="mt-1 w-full border border-[#173D32]/20 px-3 py-2 text-xs"
                  />
                </div>
                <div>
                  <label className="font-semibold text-[#173D32]">Confirm New Password</label>
                  <input
                    type={showPwFields ? 'text' : 'password'}
                    required
                    autoComplete="new-password"
                    value={pwConfirm}
                    onChange={(e) => setPwConfirm(e.target.value)}
                    className="mt-1 w-full border border-[#173D32]/20 px-3 py-2 text-xs"
                  />
                </div>
              </div>

              <div className="border border-[#173D32]/10 bg-[#F8F6EF]/70 p-3">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="font-semibold text-[#173D32]">Strength</span>
                  <span className={pwStrength.valid ? 'font-semibold text-emerald-700' : 'text-amber-800'}>
                    {pwStrength.label}
                  </span>
                </div>
                <div className="mt-1.5 flex gap-1">
                  {[1, 2, 3, 4, 5].map((idx) => (
                    <div
                      key={idx}
                      className={`h-1.5 flex-1 ${
                        idx <= pwStrength.score
                          ? pwStrength.score >= 5
                            ? 'bg-emerald-600'
                            : pwStrength.score >= 3
                              ? 'bg-[#A88A36]'
                              : 'bg-red-500'
                          : 'bg-[#173D32]/12'
                      }`}
                    />
                  ))}
                </div>
                <div className="mt-2 grid grid-cols-1 gap-1 text-[10.5px] sm:grid-cols-2">
                  {pwStrength.checks.map((c) => (
                    <span key={c.id} className={c.passed ? 'text-emerald-800' : 'text-[#292B28]/55'}>
                      {c.passed ? '✓' : '○'} {c.label}
                    </span>
                  ))}
                </div>
              </div>

              <button
                type="submit"
                disabled={pwBusy}
                className="inline-flex items-center gap-1.5 bg-[#173D32] px-4 py-2.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#FFFFFF] hover:bg-[#10291F] disabled:opacity-60"
              >
                <Lock className="h-3.5 w-3.5 text-[#DFC57B]" />
                <span>{pwBusy ? 'Updating...' : 'Update Password & Revoke Others'}</span>
              </button>
            </>
          )}
        </form>

        {/* 3. Registered & Notification Email */}
        <form onSubmit={handleSaveNotifications} className="space-y-4 border border-[#173D32]/12 bg-[#FFFFFF] p-6">
          <div className="flex items-center gap-2 border-b border-[#173D32]/10 pb-3">
            <Mail className="h-4 w-4 text-[#A88A36]" />
            <div>
              <h3 className="font-serif text-lg text-[#10291F]">Registered & Alert Email</h3>
              <p className="text-[11px] text-[#292B28]/65">
                Where security notifications for your account are dispatched.
              </p>
            </div>
          </div>

          <div>
            <label className="font-semibold text-[#173D32]">Registered Account Identifier</label>
            <input
              type="text"
              readOnly
              value={profile.email}
              className="mt-1 w-full border border-[#173D32]/12 bg-[#F8F6EF] px-3 py-2 font-mono text-xs text-[#292B28]/75"
            />
          </div>

          <div>
            <label className="font-semibold text-[#173D32]">Security Notification Email Override</label>
            <input
              type="email"
              value={notifEmail}
              onChange={(e) => setNotifEmail(e.target.value)}
              placeholder="Leave blank to use server default (ADMIN_NOTIFICATION_EMAIL)"
              className="mt-1 w-full border border-[#173D32]/20 px-3 py-2 text-xs"
            />
          </div>

          <label className="flex cursor-pointer items-center gap-2.5 text-[#10291F]">
            <input
              type="checkbox"
              checked={alertsEnabled}
              onChange={(e) => setAlertsEnabled(e.target.checked)}
              className="h-3.5 w-3.5 accent-[#173D32]"
            />
            <span>Send automatic email alerts on sign-in, new devices, and account changes</span>
          </label>

          <button
            type="submit"
            disabled={savingNotif}
            className="inline-flex items-center gap-1.5 bg-[#173D32] px-4 py-2.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#FFFFFF] hover:bg-[#10291F] disabled:opacity-60"
          >
            <CheckCircle2 className="h-3.5 w-3.5 text-[#DFC57B]" />
            <span>{savingNotif ? 'Saving...' : 'Save Alert Preferences'}</span>
          </button>
        </form>

        {/* 4. Two-Factor Authentication (Real Firebase MFA Status) */}
        <div className="space-y-4 border border-[#173D32]/12 bg-[#FFFFFF] p-6">
          <div className="flex items-center gap-2 border-b border-[#173D32]/10 pb-3">
            <Smartphone className="h-4 w-4 text-[#A88A36]" />
            <div>
              <h3 className="font-serif text-lg text-[#10291F]">Two-Factor Authentication (2FA)</h3>
              <p className="text-[11px] text-[#292B28]/65">
                Live Firebase Multi-Factor Authentication enrollment status.
              </p>
            </div>
          </div>

          <div className="flex items-center justify-between border border-[#173D32]/12 bg-[#F8F6EF]/70 px-4 py-3">
            <span className="font-semibold text-[#10291F]">Enrollment Status</span>
            <span
              className={`px-2.5 py-1 text-[10.5px] font-semibold uppercase tracking-[0.12em] ${
                mfaInfo.count > 0
                  ? 'bg-emerald-100 text-emerald-900'
                  : 'bg-amber-100 text-amber-900'
              }`}
            >
              {mfaInfo.count > 0 ? `Enabled (${mfaInfo.count} factor)` : 'Not Enrolled'}
            </span>
          </div>

          {mfaInfo.count > 0 ? (
            <p className="text-[11.5px] text-emerald-900">
              Active factors: {mfaInfo.labels.join(', ')}
            </p>
          ) : (
            <p className="text-[11.5px] leading-relaxed text-[#292B28]/72">
              To enable enforced TOTP or SMS 2FA, upgrade your Firebase project to{' '}
              <span className="font-semibold text-[#173D32]">Identity Platform</span> in Firebase Console → Authentication → Settings → Multi-factor authentication. This panel reads real enrolled factors directly from Firebase Auth.
            </p>
          )}
        </div>
      </div>

      {/* 5. Active Sessions */}
      <div className="border border-[#173D32]/12 bg-[#FFFFFF]">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#173D32]/12 px-6 py-4">
          <div className="flex items-center gap-2">
            <Laptop className="h-4 w-4 text-[#A88A36]" />
            <div>
              <h3 className="font-serif text-lg text-[#10291F]">Active Sessions & Devices</h3>
              <p className="text-[11px] text-[#292B28]/65">
                Monitor signed-in browsers and revoke access remotely.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setConfirmState({ type: 'logoutAll' })}
            className="inline-flex items-center gap-1.5 border border-red-300 bg-red-50 px-3.5 py-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-red-900 hover:bg-red-100"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span>Logout From All Devices</span>
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[700px] text-left text-xs">
            <thead className="border-b border-[#173D32]/10 bg-[#F8F6EF] text-[10.5px] uppercase tracking-[0.14em] text-[#173D32]">
              <tr>
                <th className="px-4 py-3">Device / Browser</th>
                <th className="px-4 py-3">IP Address</th>
                <th className="px-4 py-3">Persistence</th>
                <th className="px-4 py-3">Last Active</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#173D32]/10">
              {sessions.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-6 text-center text-[#292B28]/60">
                    No recorded sessions yet.
                  </td>
                </tr>
              ) : (
                sessions.map((sess) => {
                  const isCurrent = sess.sessionId === currentSessionId;
                  return (
                    <tr key={sess.id}>
                      <td className="px-4 py-3">
                        <p className="font-medium text-[#10291F]">
                          {sess.deviceLabel}{' '}
                          {isCurrent ? (
                            <span className="ml-1.5 bg-[#173D32] px-1.5 py-0.5 text-[9.5px] uppercase tracking-[0.12em] text-[#DFC57B]">
                              Current
                            </span>
                          ) : null}
                        </p>
                        <p className="text-[11px] text-[#292B28]/60">{sess.browser}</p>
                      </td>
                      <td className="px-4 py-3 font-mono text-[11px]">{sess.ipAddress}</td>
                      <td className="px-4 py-3 text-[11px]">
                        {sess.rememberMe ? 'Remember Me' : 'Session Only'}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 tabular-nums text-[11px] text-[#292B28]/70">
                        {sess.lastActiveAt ? sess.lastActiveAt.toDate().toLocaleString() : '—'}
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.12em] ${
                            sess.active
                              ? 'bg-emerald-100 text-emerald-900'
                              : 'bg-neutral-200 text-neutral-700'
                          }`}
                        >
                          {sess.active ? 'Active' : 'Revoked'}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right">
                        {sess.active ? (
                          <button
                            type="button"
                            disabled={revokingId === sess.id}
                            onClick={() => void handleRevokeSession(sess)}
                            className="border border-red-300 px-2.5 py-1 text-[10.5px] font-semibold uppercase tracking-[0.12em] text-red-900 hover:bg-red-50 disabled:opacity-50"
                          >
                            {revokingId === sess.id ? '...' : 'Revoke'}
                          </button>
                        ) : (
                          <span className="text-[10.5px] text-[#292B28]/45">Ended</span>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* 6. Login History & Recent Security Activities (Latest 50) */}
      <div className="border border-[#173D32]/12 bg-[#FFFFFF]">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#173D32]/12 px-6 py-4">
          <div className="flex items-center gap-2">
            <History className="h-4 w-4 text-[#A88A36]" />
            <div>
              <h3 className="font-serif text-lg text-[#10291F]">Login History & Security Activity</h3>
              <p className="text-[11px] text-[#292B28]/65">
                Append-only record of the latest 50 authentication and security events.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {(
              [
                ['all', 'All'],
                ['logins', 'Logins'],
                ['failed', 'Failed'],
                ['changes', 'Account Changes'],
                ['sessions', 'Sessions'],
              ] as [LogFilter, string][]
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setLogFilter(key)}
                className={`border px-2.5 py-1 text-[10.5px] font-semibold uppercase tracking-[0.12em] ${
                  logFilter === key
                    ? 'border-[#173D32] bg-[#173D32] text-[#FFFFFF]'
                    : 'border-[#173D32]/20 bg-[#F8F6EF] text-[#173D32]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[740px] text-left text-xs">
            <thead className="border-b border-[#173D32]/10 bg-[#F8F6EF] text-[10.5px] uppercase tracking-[0.14em] text-[#173D32]">
              <tr>
                <th className="px-4 py-3">Timestamp</th>
                <th className="px-4 py-3">Event</th>
                <th className="px-4 py-3">Actor</th>
                <th className="px-4 py-3">Device / IP</th>
                <th className="px-4 py-3">Summary</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#173D32]/10">
              {loadingActivity ? (
                <tr>
                  <td colSpan={5} className="px-4 py-8 text-center text-[#292B28]/60">
                    Loading security events...
                  </td>
                </tr>
              ) : filteredLogs.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-4 py-8 text-center text-[#292B28]/60">
                    No matching security events recorded yet.
                  </td>
                </tr>
              ) : (
                filteredLogs.map((log) => (
                  <tr key={log.id}>
                    <td className="whitespace-nowrap px-4 py-3 tabular-nums text-[11px] text-[#292B28]/70">
                      {log.createdAt ? log.createdAt.toDate().toLocaleString() : '—'}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`px-2 py-0.5 font-mono text-[10px] font-semibold ${
                          log.severity === 'critical'
                            ? 'bg-red-100 text-red-900'
                            : log.severity === 'warning'
                              ? 'bg-amber-100 text-amber-900'
                              : 'bg-emerald-50 text-emerald-900'
                        }`}
                      >
                        {log.eventType}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-medium text-[#10291F]">{log.actorUserId || log.actorEmail}</p>
                      <p className="text-[10.5px] text-[#A88A36]">{log.actorRole}</p>
                    </td>
                    <td className="px-4 py-3 text-[11px] text-[#292B28]/75">
                      <p>{log.deviceLabel}</p>
                      <p className="font-mono text-[10.5px] text-[#292B28]/55">{log.ipAddress}</p>
                    </td>
                    <td className="px-4 py-3 text-[#292B28]/85">{log.summary}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
