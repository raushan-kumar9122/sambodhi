import React, { useState } from 'react';
import { ArrowLeft, Eye, EyeOff, KeyRound, Lock, ShieldCheck, UserCheck } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useCms } from '../../context/CmsContext';

interface AdminLoginProps {
  onNavigate: (href: string) => void;
}

export const AdminLogin: React.FC<AdminLoginProps> = ({ onNavigate }) => {
  const { global } = useCms();
  const {
    loginWithGoogle,
    loginWithEmail,
    requestPasswordReset,
    authError,
    clearAuthError,
    user,
    logout,
  } = useAuth();

  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [resetMode, setResetMode] = useState(false);
  const [resetMessage, setResetMessage] = useState<string | null>(null);

  const handleCredentialSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    clearAuthError();
    setResetMessage(null);
    setSubmitting(true);
    try {
      if (resetMode) {
        await requestPasswordReset(identifier);
        setResetMessage('If an email-based account exists, a password reset link has been sent.');
      } else {
        await loginWithEmail(identifier, password);
      }
    } catch (err) {
      if (resetMode) {
        setResetMessage(
          err instanceof Error ? err.message : 'Unable to send reset email right now.',
        );
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleGoogle = async () => {
    clearAuthError();
    setSubmitting(true);
    try {
      await loginWithGoogle();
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
              ? 'Enter your authorized staff email to receive a password reset link. For User ID accounts, ask a Super Admin.'
              : 'Sign in with your Super-Admin-generated User ID & Password, Email, or authorized Google account.'}
          </p>
        </div>

        {authError ? (
          <div className="mt-6 border border-red-300 bg-red-50 p-3.5 text-xs leading-relaxed text-red-900">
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
          <div className="mt-6 border border-[#173D32]/25 bg-[#173D32]/8 p-3.5 text-xs leading-relaxed text-[#10291F]">
            {resetMessage}
          </div>
        ) : null}

        {/* Primary Google Workspace / Firebase Auth Sign-In */}
        {!resetMode ? (
          <div className="mt-7">
            <button
              type="button"
              disabled={submitting}
              onClick={() => void handleGoogle()}
              className="flex w-full items-center justify-center gap-3 border border-[#173D32] bg-[#173D32] px-5 py-3.5 text-xs font-semibold uppercase tracking-[0.16em] text-[#FFFFFF] transition-colors hover:bg-[#10291F] disabled:opacity-60"
            >
              <ShieldCheck className="h-4 w-4 text-[#DFC57B]" />
              <span>{submitting ? 'Verifying...' : 'Sign In with Google'}</span>
            </button>

            <div className="my-6 flex items-center gap-3">
              <span className="h-px flex-1 bg-[#173D32]/15" />
              <span className="text-[10px] font-medium uppercase tracking-[0.18em] text-[#292B28]/50">
                Or Staff User ID & Password
              </span>
              <span className="h-px flex-1 bg-[#173D32]/15" />
            </div>
          </div>
        ) : null}

        <form onSubmit={handleCredentialSubmit} className="mt-4 space-y-4">
          <div>
            <label className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-[#173D32]">
              {resetMode ? 'Staff Email' : 'User ID or Email'}
            </label>
            <div className="relative mt-1.5">
              <UserCheck className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#173D32]/45" />
              <input
                type={resetMode ? 'email' : 'text'}
                required
                autoComplete="username"
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                placeholder={resetMode ? 'staff@sambodhiretreat.com' : 'SR-ED-4821 or staff@sambodhiretreat.com'}
                className="w-full border border-[#173D32]/20 bg-[#FFFFFF] py-2.5 pl-10 pr-3.5 text-sm text-[#10291F] focus:border-[#A88A36] focus:outline-none"
              />
            </div>
          </div>

          {!resetMode ? (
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
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full border border-[#173D32]/20 bg-[#FFFFFF] py-2.5 pl-10 pr-10 text-sm text-[#10291F] focus:border-[#A88A36] focus:outline-none"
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
          ) : null}

          <button
            type="submit"
            disabled={submitting}
            className="flex w-full items-center justify-center gap-2 border border-[#A88A36] bg-[#A88A36] px-5 py-3 text-xs font-semibold uppercase tracking-[0.16em] text-[#10291F] transition-colors hover:border-[#173D32] hover:bg-[#173D32] hover:text-[#FFFFFF] disabled:opacity-60"
          >
            <KeyRound className="h-3.5 w-3.5" />
            <span>
              {submitting
                ? 'Please wait...'
                : resetMode
                  ? 'Send Password Reset Link'
                  : 'Sign In with User ID / Email'}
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
              {resetMode ? 'Return to sign in' : 'Forgot email password?'}
            </button>
          </div>
        </form>
      </div>

      <p className="text-center text-[11px] text-[#F8F6EF]/45">
        Sambodhi Retreat · Enterprise Content & Reservations Management
      </p>
    </div>
  );
};
