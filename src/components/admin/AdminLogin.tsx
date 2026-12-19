import React, { useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  Eye,
  EyeOff,
  KeyRound,
  Lock,
  ShieldCheck,
  UserCheck,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useCms } from '../../context/CmsContext';
import { requestForgotPasswordAlert } from '../../services/securityService';

interface AdminLoginProps {
  onNavigate: (href: string) => void;
}

function formatCountdown(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

export const AdminLogin: React.FC<AdminLoginProps> = ({ onNavigate }) => {
  const { global } = useCms();
  const {
    loginWithGoogle,
    loginWithEmail,
    requestPasswordReset,
    authError,
    clearAuthError,
    loginLockoutSeconds,
    remainingAttempts,
    user,
    logout,
  } = useAuth();

  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [resetMode, setResetMode] = useState(false);
  const [resetMessage, setResetMessage] = useState<string | null>(null);

  const isLocked = !resetMode && loginLockoutSeconds > 0;

  const handleCredentialSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isLocked) return;
    clearAuthError();
    setResetMessage(null);
    setSubmitting(true);
    try {
      if (resetMode) {
        const genericMsg = await requestForgotPasswordAlert(identifier);
        try {
          await requestPasswordReset(identifier);
        } catch {
          // Intentionally keep response non-enumerating so attackers cannot probe registered emails
        }
        setResetMessage(genericMsg);
      } else {
        await loginWithEmail(identifier, password, rememberMe);
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleGoogle = async () => {
    clearAuthError();
    setSubmitting(true);
    try {
      await loginWithGoogle(rememberMe);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col justify-between bg-[#10291F] px-6 py-10 text-[#F8F6EF]">
      <div className="mx-auto flex w-full max-w-5xl items-center justify-between">
        <button
          type="button"
          onClick={() => onNavigate('/')}
          className="inline-flex items-center gap-2 text-xs font-medium uppercase tracking-[0.16em] text-[#DFC57B] transition-colors hover:text-[#FFFFFF]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Back to Website</span>
        </button>
        <p className="text-[11px] uppercase tracking-[0.2em] text-[#F8F6EF]/55">
          Authorized Personnel Only
        </p>
      </div>

      <div className="mx-auto my-8 w-full max-w-md border border-[#A88A36]/35 bg-[#F8F6EF] p-8 text-[#292B28] shadow-2xl sm:p-10">
        <div className="flex flex-col items-center text-center">
          <img
            src={global.logoUrl}
            alt={global.siteName}
            className="h-20 w-auto object-contain mix-blend-multiply"
          />
          <p className="mt-5 text-[10.5px] font-semibold uppercase tracking-[0.24em] text-[#A88A36]">
            Master Administration Portal
          </p>
          <h1 className="mt-2 font-serif text-2xl text-[#10291F]">
            {resetMode ? 'Reset Staff Password' : 'Sambodhi Retreat CMS'}
          </h1>
          <p className="mt-2 text-xs leading-relaxed text-[#292B28]/70">
            {resetMode
              ? 'Enter your registered administrator email to receive a single-use recovery link. For internal User ID accounts, contact the Super Admin.'
              : 'Sign in with your Admin User ID & Password, registered Email, or authorized Google account.'}
          </p>
        </div>

        {isLocked ? (
          <div className="mt-6 flex items-start gap-2.5 border border-amber-400 bg-amber-50 p-3.5 text-xs leading-relaxed text-amber-950">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
            <div>
              <p className="font-semibold">Temporary Security Lockout Active</p>
              <p className="mt-0.5">
                Please wait <span className="font-mono font-semibold">{formatCountdown(loginLockoutSeconds)}</span> before attempting to sign in again.
              </p>
            </div>
          </div>
        ) : null}

        {authError ? (
          <div className="mt-5 border border-red-300 bg-red-50 p-3.5 text-xs leading-relaxed text-red-900">
            <p>{authError}</p>
            {user ? (
              <button
                type="button"
                onClick={() => void logout()}
                className="mt-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-red-950 underline"
              >
                Sign out ({user.email})
              </button>
            ) : null}
          </div>
        ) : null}

        {resetMessage ? (
          <div className="mt-5 border border-[#173D32]/25 bg-[#173D32]/8 p-3.5 text-xs leading-relaxed text-[#10291F]">
            {resetMessage}
          </div>
        ) : null}

        <form onSubmit={handleCredentialSubmit} className="mt-7 space-y-4">
          <div>
            <label className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-[#173D32]">
              {resetMode ? 'Registered Email' : 'User ID / Username or Email'}
            </label>
            <div className="relative mt-1.5">
              <UserCheck className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#173D32]/45" />
              <input
                type={resetMode ? 'email' : 'text'}
                required
                autoComplete="username"
                disabled={isLocked}
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                placeholder={resetMode ? 'admin@sambodhiretreat.com' : 'Enter User ID or Email'}
                className="w-full border border-[#173D32]/20 bg-[#FFFFFF] py-2.5 pl-10 pr-3.5 text-sm text-[#10291F] focus:border-[#A88A36] focus:outline-none disabled:opacity-60"
              />
            </div>
          </div>

          {!resetMode ? (
            <>
              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-[#173D32]">
                  Password
                </label>
                <div className="relative mt-1.5">
                  <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#173D32]/45" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    autoComplete="current-password"
                    disabled={isLocked}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full border border-[#173D32]/20 bg-[#FFFFFF] py-2.5 pl-10 pr-10 text-sm text-[#10291F] focus:border-[#A88A36] focus:outline-none disabled:opacity-60"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#173D32]/55 hover:text-[#10291F]"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between pt-0.5 text-xs">
                <label className="inline-flex cursor-pointer items-center gap-2 text-[#292B28]/80">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="h-3.5 w-3.5 accent-[#173D32]"
                  />
                  <span>Remember me on this device</span>
                </label>
                {remainingAttempts !== null && remainingAttempts > 0 && remainingAttempts < 5 ? (
                  <span className="text-[11px] font-medium text-amber-800">
                    {remainingAttempts} left
                  </span>
                ) : null}
              </div>
            </>
          ) : null}

          <button
            type="submit"
            disabled={submitting || isLocked}
            className="flex w-full items-center justify-center gap-2 border border-[#173D32] bg-[#173D32] px-5 py-3.5 text-xs font-semibold uppercase tracking-[0.16em] text-[#FFFFFF] transition-colors hover:bg-[#10291F] disabled:opacity-60"
          >
            <KeyRound className="h-3.5 w-3.5 text-[#DFC57B]" />
            <span>
              {submitting
                ? 'Verifying...'
                : isLocked
                  ? `Locked (${formatCountdown(loginLockoutSeconds)})`
                  : resetMode
                    ? 'Send Reset Link'
                    : 'Sign In to Admin Panel'}
            </span>
          </button>

          <div className="pt-1 text-center">
            <button
              type="button"
              onClick={() => {
                setResetMode(!resetMode);
                setResetMessage(null);
                clearAuthError();
              }}
              className="text-xs text-[#173D32] underline-offset-4 hover:underline"
            >
              {resetMode ? 'Return to sign in' : 'Forgot password?'}
            </button>
          </div>
        </form>

        {/* Secondary Owner Google Sign-In */}
        {!resetMode ? (
          <div className="mt-6">
            <div className="mb-4 flex items-center gap-3">
              <span className="h-px flex-1 bg-[#173D32]/15" />
              <span className="text-[10px] font-medium uppercase tracking-[0.18em] text-[#292B28]/50">
                Owner Access
              </span>
              <span className="h-px flex-1 bg-[#173D32]/15" />
            </div>

            <button
              type="button"
              disabled={submitting}
              onClick={() => void handleGoogle()}
              className="flex w-full items-center justify-center gap-2.5 border border-[#A88A36]/55 bg-[#FFFFFF] px-5 py-2.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#173D32] transition-colors hover:border-[#A88A36] hover:bg-[#A88A36] hover:text-[#10291F] disabled:opacity-60"
            >
              <ShieldCheck className="h-3.5 w-3.5 text-[#A88A36]" />
              <span>{submitting ? 'Verifying...' : 'Sign In with Google'}</span>
            </button>
          </div>
        ) : null}
      </div>

      <p className="text-center text-[11px] text-[#F8F6EF]/45">
        Sambodhi Retreat · Protected Admin Authentication & Security Alerts
      </p>
    </div>
  );
};
