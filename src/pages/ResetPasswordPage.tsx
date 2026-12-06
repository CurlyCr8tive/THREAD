/**
 * Password Reset Callback Page
 * Handles redirect from email reset link
 * User lands here after clicking reset link in their email
 */

import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import Card from '../components/Card';
import { AlertCircle, CheckCircle } from 'lucide-react';

interface ResetPasswordPageProps {
  onCancel: () => void;
}

export default function ResetPasswordPage({ onCancel }: ResetPasswordPageProps) {
  const [isValidToken, setIsValidToken] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isUpdating, setIsUpdating] = useState(false);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    // Check if we have a valid session from the reset email
    const checkResetToken = async () => {
      try {
        const { data } = await supabase.auth.getSession();
        
        if (data?.session) {
          // Valid reset session exists
          setIsValidToken(true);
        } else {
          setError('Invalid or expired reset link. Please try again.');
        }
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Failed to validate reset link';
        setError(message);
      } finally {
        setIsLoading(false);
      }
    };

    checkResetToken();
  }, []);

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

    setIsUpdating(true);

    try {
      const { error: err } = await supabase.auth.updateUser({
        password: newPassword,
      });

      if (err) throw err;
      setSuccess(true);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to update password';
      setError(message);
    } finally {
      setIsUpdating(false);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-cream flex items-center justify-center p-4">
        <Card className="w-full max-w-md text-center">
          <div className="inline-flex h-12 w-12 animate-spin rounded-full border-4 border-plum-200 border-t-plum-600" />
          <p className="mt-4 text-sm text-charcoal-soft">Validating reset link...</p>
        </Card>
      </div>
    );
  }

  if (error && !isValidToken) {
    return (
      <div className="min-h-screen bg-cream flex items-center justify-center p-4">
        <Card className="w-full max-w-md">
          <div className="space-y-6">
            <div className="flex gap-3 rounded-2xl bg-rose-100 p-4 items-start">
              <AlertCircle className="h-5 w-5 text-rose-500 flex-shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-medium text-rose-800">Reset Link Invalid</p>
                <p className="text-xs text-rose-700 mt-1">{error}</p>
              </div>
            </div>

            <button
              onClick={onCancel}
              className="w-full rounded-full bg-plum-600 py-3 font-medium text-cream shadow-sm transition-colors hover:bg-plum-700"
            >
              Back to Sign In
            </button>
          </div>
        </Card>
      </div>
    );
  }

  if (success) {
    return (
      <div className="min-h-screen bg-cream flex items-center justify-center p-4">
        <Card className="w-full max-w-md">
          <div className="space-y-6">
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
              onClick={onCancel}
              className="w-full rounded-full bg-plum-600 py-3 font-medium text-cream shadow-sm transition-colors hover:bg-plum-700"
            >
              Back to Sign In
            </button>
          </div>
        </Card>
      </div>
    );
  }

  if (!isValidToken) {
    return null;
  }

  // Show the new password form
  return (
    <div className="min-h-screen bg-cream flex items-center justify-center p-4">
      <Card className="w-full max-w-md">
        <div className="space-y-6">
          <div className="space-y-2">
            <h1 className="font-serif text-3xl font-serif text-charcoal">
              Set New Password
            </h1>
            <p className="text-sm text-charcoal-soft">
              Enter your new password below
            </p>
          </div>

          {error && (
            <div className="flex gap-3 rounded-2xl bg-rose-100 p-4 items-start">
              <AlertCircle className="h-5 w-5 text-rose-500 flex-shrink-0 mt-0.5" />
              <p className="text-sm text-rose-600">{error}</p>
            </div>
          )}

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
                disabled={isUpdating}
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
                disabled={isUpdating}
                className="w-full rounded-2xl border border-plum-100 bg-paper px-4 py-3 text-sm text-charcoal placeholder:text-charcoal-soft/50 focus:border-plum-300 focus:outline-none disabled:bg-cream-dark disabled:cursor-not-allowed transition-colors"
              />
            </div>

            <button
              type="submit"
              disabled={isUpdating}
              className="w-full rounded-full bg-plum-600 py-3 font-medium text-cream shadow-sm transition-colors hover:bg-plum-700 disabled:bg-plum-300 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {isUpdating ? (
                <>
                  <div className="h-4 w-4 animate-spin rounded-full border-2 border-cream border-t-transparent" />
                  Updating...
                </>
              ) : (
                <>
                  Update Password
                </>
              )}
            </button>
          </form>

          <div className="text-center pt-6 border-t border-plum-100">
            <button
              onClick={onCancel}
              disabled={isUpdating}
              className="text-sm font-medium text-plum-600 hover:text-plum-700 disabled:text-plum-300 transition-colors"
            >
              Back to Sign In
            </button>
          </div>
        </div>
      </Card>
    </div>
  );
}
