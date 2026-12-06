/**
 * PasswordResetForm Component
 * Handles password recovery via email
 * User enters email, receives reset link, sets new password
 */

import { useState } from 'react';
import { ChevronRight, AlertCircle, CheckCircle, ArrowLeft } from 'lucide-react';
import Card from '../components/Card';
import { supabase } from '../lib/supabase';

interface PasswordResetFormProps {
  onBack: () => void;
}

type ResetStep = 'email' | 'confirm' | 'newPassword' | 'success';

export default function PasswordResetForm({ onBack }: PasswordResetFormProps) {
  const [step, setStep] = useState<ResetStep>('email');
  const [email, setEmail] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleSendReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsLoading(true);

    if (!email || !email.includes('@')) {
      setError('Please enter a valid email address');
      setIsLoading(false);
      return;
    }

    try {
      const { error: err } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/reset-password`,
      });

      if (err) throw err;

      // Show confirmation message
      setStep('confirm');
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to send reset email';
      setError(message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleUpdatePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!newPassword || !confirmPassword) {
      setError('Please fill in all fields');
      return;
    }

    if (newPassword !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    if (newPassword.length < 8) {
      setError('Password must be at least 8 characters');
      return;
    }

    setIsLoading(true);

    try {
      const { error: err } = await supabase.auth.updateUser({
        password: newPassword,
      });

      if (err) throw err;

      setStep('success');
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to update password';
      setError(message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-cream flex items-center justify-center p-4">
      <Card className="w-full max-w-md">
        <div className="space-y-6">
          {/* Header with Back Button */}
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onBack}
              disabled={isLoading}
              className="p-2 hover:bg-plum-50 rounded-full transition-colors disabled:opacity-50"
            >
              <ArrowLeft className="h-5 w-5 text-charcoal" />
            </button>
            <div>
              <h1 className="font-serif text-2xl font-serif text-charcoal">
                Reset Password
              </h1>
              <p className="text-sm text-charcoal-soft">
                {step === 'email' && 'Enter your email to receive a reset link'}
                {step === 'confirm' && 'Check your email for instructions'}
                {step === 'newPassword' && 'Create a new password'}
                {step === 'success' && 'Password updated'}
              </p>
            </div>
          </div>

          {/* Error Message */}
          {error && (
            <div className="flex gap-3 rounded-2xl bg-rose-100 p-4 items-start">
              <AlertCircle className="h-5 w-5 text-rose-500 flex-shrink-0 mt-0.5" />
              <p className="text-sm text-rose-600">{error}</p>
            </div>
          )}

          {/* Step 1: Email Input */}
          {step === 'email' && (
            <form onSubmit={handleSendReset} className="space-y-4">
              <div className="space-y-2">
                <label
                  htmlFor="reset-email"
                  className="text-sm font-medium text-charcoal"
                >
                  Email address
                </label>
                <input
                  id="reset-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  disabled={isLoading}
                  className="w-full rounded-2xl border border-plum-100 bg-paper px-4 py-3 text-sm text-charcoal placeholder:text-charcoal-soft/50 focus:border-plum-300 focus:outline-none disabled:bg-cream-dark disabled:cursor-not-allowed transition-colors"
                />
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full rounded-full bg-plum-600 py-3 font-medium text-cream shadow-sm transition-colors hover:bg-plum-700 disabled:bg-plum-300 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {isLoading ? (
                  <>
                    <div className="h-4 w-4 animate-spin rounded-full border-2 border-cream border-t-transparent" />
                    Sending...
                  </>
                ) : (
                  <>
                    Send Reset Link
                    <ChevronRight className="h-4 w-4" />
                  </>
                )}
              </button>
            </form>
          )}

          {/* Step 2: Confirmation */}
          {step === 'confirm' && (
            <div className="space-y-4">
              <div className="rounded-2xl bg-sage-100 p-4 space-y-3">
                <div className="flex gap-3">
                  <CheckCircle className="h-5 w-5 text-sage-600 flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="text-sm font-medium text-sage-800">Email sent!</p>
                    <p className="text-xs text-sage-700 mt-1">
                      We've sent a password reset link to <strong>{email}</strong>. Check your inbox and click the link to continue.
                    </p>
                  </div>
                </div>
              </div>

              <div className="space-y-3 border-t border-plum-100 pt-6">
                <p className="text-xs text-charcoal-soft text-center">
                  Didn't receive an email? Check your spam folder or try again.
                </p>
                <button
                  type="button"
                  onClick={() => setStep('email')}
                  disabled={isLoading}
                  className="text-sm font-medium text-plum-600 hover:text-plum-700 disabled:text-plum-300 transition-colors"
                >
                  Try another email
                </button>
              </div>
            </div>
          )}

          {/* Step 3: New Password (shown after clicking email link) */}
          {step === 'newPassword' && (
            <form onSubmit={handleUpdatePassword} className="space-y-4">
              <div className="space-y-2">
                <label
                  htmlFor="new-password"
                  className="text-sm font-medium text-charcoal"
                >
                  New Password
                </label>
                <input
                  id="new-password"
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="••••••••"
                  disabled={isLoading}
                  className="w-full rounded-2xl border border-plum-100 bg-paper px-4 py-3 text-sm text-charcoal placeholder:text-charcoal-soft/50 focus:border-plum-300 focus:outline-none disabled:bg-cream-dark disabled:cursor-not-allowed transition-colors"
                />
              </div>

              <div className="space-y-2">
                <label
                  htmlFor="confirm-password"
                  className="text-sm font-medium text-charcoal"
                >
                  Confirm Password
                </label>
                <input
                  id="confirm-password"
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="••••••••"
                  disabled={isLoading}
                  className="w-full rounded-2xl border border-plum-100 bg-paper px-4 py-3 text-sm text-charcoal placeholder:text-charcoal-soft/50 focus:border-plum-300 focus:outline-none disabled:bg-cream-dark disabled:cursor-not-allowed transition-colors"
                />
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full rounded-full bg-plum-600 py-3 font-medium text-cream shadow-sm transition-colors hover:bg-plum-700 disabled:bg-plum-300 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {isLoading ? (
                  <>
                    <div className="h-4 w-4 animate-spin rounded-full border-2 border-cream border-t-transparent" />
                    Updating...
                  </>
                ) : (
                  <>
                    Update Password
                    <ChevronRight className="h-4 w-4" />
                  </>
                )}
              </button>
            </form>
          )}

          {/* Step 4: Success */}
          {step === 'success' && (
            <div className="space-y-4">
              <div className="rounded-2xl bg-sage-100 p-4 space-y-3">
                <div className="flex gap-3">
                  <CheckCircle className="h-5 w-5 text-sage-600 flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="text-sm font-medium text-sage-800">Password updated!</p>
                    <p className="text-xs text-sage-700 mt-1">
                      Your password has been successfully changed. You can now sign in with your new password.
                    </p>
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={onBack}
                className="w-full rounded-full bg-plum-600 py-3 font-medium text-cream shadow-sm transition-colors hover:bg-plum-700 flex items-center justify-center gap-2"
              >
                Back to Sign In
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          )}
        </div>
      </Card>
    </div>
  );
}
