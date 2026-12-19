import React, { useEffect, useState } from 'react';
import { confirmPasswordReset, verifyPasswordResetCode } from 'firebase/auth';
import { ArrowLeft, CheckCircle2, Eye, EyeOff, KeyRound, Lock, XCircle } from 'lucide-react';
import { auth } from '../../lib/firebase';
import { useCms } from '../../context/CmsContext';
import {
  evaluatePasswordStrength,
  notifyPasswordResetComplete,
} from '../../services/securityService';

interface ResetPasswordPageProps {
  onNavigate: (href: string) => void;
}

export const ResetPasswordPage: React.FC<ResetPasswordPageProps> = ({ onNavigate }) => {
  const { global } = useCms();

  const [oobCode] = useState<string>(() => {
    const params = new URLSearchParams(window.location.search);
    return params.get('oobCode') || '';
  });

  const [verifying, setVerifying] = useState(true);
  const [accountEmail, setAccountEmail] = useState('');
  const [codeError, setCodeError] = useState<string | null>(null);

  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showNew, setShowNew] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [completed, setCompleted] = useState(false);

  const strength = evaluatePasswordStrength(newPassword);

  useEffect(() => {
    let active = true;
    async function verify() {
      if (!oobCode) {
        if (active) {
          setCodeError('Missing password reset token. Please request a fresh recovery link from the login page.');
          setVerifying(false);
        }
        return;
      }

      try {
        const email = await verifyPasswordResetCode(auth, oobCode);
        if (active) {
          setAccountEmail(email);
          setCodeError(null);
        }
      } catch {
        if (active) {
          setCodeError(
            'This password reset link is invalid, has already been used, or has expired. Please request a new reset link.',
          );
        }
      } finally {
        if (active) setVerifying(false);
      }
    }
    void verify();
    return () => {
      active = false;
    };
  }, [oobCode]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);

    if (!strength.valid) {
      setSubmitError('Please meet all password strength requirements (minimum 12 characters with mixed case, number, and symbol).');
      return;
    }
    if (newPassword !== confirmPassword) {
      setSubmitError('New password and confirmation do not match.');
      return;
    }

    setSubmitting(true);
    try {
      await confirmPasswordReset(auth, oobCode, newPassword);
      await notifyPasswordResetComplete(accountEmail);
      setCompleted(true);
    } catch {
      setSubmitError(
        'Unable to complete password reset. The link may have expired or already been used.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col justify-between bg-[#10291F] px-6 py-10 text-[#F8F6EF]">
      <div className="mx-auto flex w-full max-w-5xl items-center justify-between">
        <button
          type="button"
          onClick={() => onNavigate('/admin/login')}
          className="inline-flex items-center gap-2 text-xs font-medium uppercase tracking-[0.16em] text-[#DFC57B] transition-colors hover:text-[#FFFFFF]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Back to Admin Login</span>
        </button>
        <p className="text-[11px] uppercase tracking-[0.2em] text-[#F8F6EF]/55">
          Secure Password Recovery
        </p>
      </div>

      <div className="mx-auto my-8 w-full max-w-md border border-[#A88A36]/35 bg-[#F8F6EF] p-8 text-[#292B28] shadow-2xl sm:p-10">
        <div className="flex flex-col items-center text-center">
          <img
            src={global.logoUrl}
            alt={global.siteName}
            className="h-16 w-auto object-contain mix-blend-multiply"
          />
          <p className="mt-4 text-[10.5px] font-semibold uppercase tracking-[0.24em] text-[#A88A36]">
            Sambodhi Retreat Security
          </p>
          <h1 className="mt-1.5 font-serif text-2xl text-[#10291F]">Set New Password</h1>
        </div>

        {verifying ? (
          <p className="mt-8 text-center text-xs uppercase tracking-[0.16em] text-[#173D32]/70">
            Validating recovery link...
          </p>
        ) : completed ? (
          <div className="mt-6 space-y-5 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-emerald-100 text-emerald-800">
              <CheckCircle2 className="h-6 w-6" />
            </div>
            <div>
              <p className="font-serif text-xl text-[#10291F]">Password Updated</p>
              <p className="mt-2 text-xs leading-relaxed text-[#292B28]/75">
                Your administrator password has been securely updated and this single-use link has been invalidated.
                A confirmation alert has been triggered for the registered security email.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('/admin/login')}
              className="w-full bg-[#173D32] px-5 py-3 text-xs font-semibold uppercase tracking-[0.16em] text-[#FFFFFF] hover:bg-[#10291F]"
            >
              Proceed to Admin Sign In
            </button>
          </div>
        ) : codeError ? (
          <div className="mt-6 space-y-5 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-red-100 text-red-800">
              <XCircle className="h-6 w-6" />
            </div>
            <p className="text-xs leading-relaxed text-red-900">{codeError}</p>
            <button
              type="button"
              onClick={() => onNavigate('/admin/login')}
              className="w-full border border-[#173D32] px-5 py-3 text-xs font-semibold uppercase tracking-[0.16em] text-[#173D32] hover:bg-[#173D32] hover:text-[#FFFFFF]"
            >
              Return to Sign In
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <p className="border border-[#173D32]/15 bg-[#FFFFFF] px-3.5 py-2 text-center text-xs text-[#173D32]">
              Resetting password for <span className="font-semibold">{accountEmail}</span>
            </p>

            {submitError ? (
              <div className="border border-red-300 bg-red-50 p-3 text-xs text-red-900">
                {submitError}
              </div>
            ) : null}

            <div>
              <label className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-[#173D32]">
                New Password (min 12 chars)
              </label>
              <div className="relative mt-1.5">
                <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#173D32]/45" />
                <input
                  type={showNew ? 'text' : 'password'}
                  required
                  autoComplete="new-password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="w-full border border-[#173D32]/20 bg-[#FFFFFF] py-2.5 pl-10 pr-10 text-sm text-[#10291F] focus:border-[#A88A36] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowNew((prev) => !prev)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#173D32]/55"
                >
                  {showNew ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-[#173D32]">
                Confirm New Password
              </label>
              <input
                type={showNew ? 'text' : 'password'}
                required
                autoComplete="new-password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="mt-1.5 w-full border border-[#173D32]/20 bg-[#FFFFFF] px-3.5 py-2.5 text-sm text-[#10291F] focus:border-[#A88A36] focus:outline-none"
              />
            </div>

            <div className="border border-[#173D32]/12 bg-[#FFFFFF] p-3">
              <div className="flex items-center justify-between text-[11px]">
                <span className="font-semibold text-[#173D32]">Strength</span>
                <span className={strength.valid ? 'font-semibold text-emerald-700' : 'text-amber-700'}>
                  {strength.label}
                </span>
              </div>
              <div className="mt-1.5 flex gap-1">
                {[1, 2, 3, 4, 5].map((idx) => (
                  <div
                    key={idx}
                    className={`h-1.5 flex-1 ${
                      idx <= strength.score
                        ? strength.score >= 5
                          ? 'bg-emerald-600'
                          : strength.score >= 3
                            ? 'bg-[#A88A36]'
                            : 'bg-red-500'
                        : 'bg-[#173D32]/12'
                    }`}
                  />
                ))}
              </div>
              <ul className="mt-2.5 space-y-1 text-[11px]">
                {strength.checks.map((c) => (
                  <li
                    key={c.id}
                    className={c.passed ? 'text-emerald-800' : 'text-[#292B28]/55'}
                  >
                    {c.passed ? '✓' : '○'} {c.label}
                  </li>
                ))}
              </ul>
            </div>

            <button
              type="submit"
              disabled={submitting || !strength.valid || newPassword !== confirmPassword}
              className="flex w-full items-center justify-center gap-2 bg-[#173D32] px-5 py-3 text-xs font-semibold uppercase tracking-[0.16em] text-[#FFFFFF] hover:bg-[#10291F] disabled:opacity-55"
            >
              <KeyRound className="h-3.5 w-3.5 text-[#DFC57B]" />
              <span>{submitting ? 'Updating...' : 'Update Password'}</span>
            </button>
          </form>
        )}
      </div>

      <p className="text-center text-[11px] text-[#F8F6EF]/45">
        Sambodhi Retreat · Single-Use Recovery Verification
      </p>
    </div>
  );
};
