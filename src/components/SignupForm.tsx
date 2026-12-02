/**
 * SignupForm Component
 * Form for new users to create an account
 * Styled consistently with THREAD design system
 */

import { useState } from 'react';
import { ChevronRight, AlertCircle, Check } from 'lucide-react';
import Card from '../components/Card';

interface SignupFormProps {
  onSubmit: (email: string, password: string) => Promise<void>;
  isLoading?: boolean;
  onToggleMode?: () => void;
}

function PasswordStrength({ password }: { password: string }): {
  strength: 'weak' | 'fair' | 'good' | 'strong';
  color: string;
} {
  if (!password) return { strength: 'weak', color: 'bg-rose-300' };
  if (password.length < 8) return { strength: 'weak', color: 'bg-rose-300' };
  if (password.length < 12) return { strength: 'fair', color: 'bg-gold-300' };
  if (/[A-Z]/.test(password) && /[0-9]/.test(password)) {
    return { strength: 'strong', color: 'bg-sage-500' };
  }
  return { strength: 'good', color: 'bg-sage-300' };
}

export default function SignupForm({
  onSubmit,
  isLoading = false,
  onToggleMode,
}: SignupFormProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [agreedToTerms, setAgreedToTerms] = useState(false);

  const { strength, color } = PasswordStrength({ password });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!email || !password || !confirmPassword) {
      setError('Please fill in all fields');
      return;
    }

    if (!email.includes('@')) {
      setError('Please enter a valid email');
      return;
    }

    if (password.length < 8) {
      setError('Password must be at least 8 characters');
      return;
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    if (!agreedToTerms) {
      setError('Please agree to the terms to continue');
      return;
    }

    try {
      await onSubmit(email, password);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Sign up failed';
      setError(message);
    }
  };

  return (
    <div className="min-h-screen bg-cream flex items-center justify-center p-4">
      <Card className="w-full max-w-md">
        <div className="space-y-6">
          {/* Header */}
          <div className="space-y-2">
            <h1 className="font-serif-display text-3xl font-serif text-charcoal">
              Join THREAD
            </h1>
            <p className="text-sm text-charcoal-soft">
              Create an account to start journaling safely
            </p>
          </div>

          {/* Error Message */}
          {error && (
            <div className="flex gap-3 rounded-2xl bg-rose-100 p-4 items-start">
              <AlertCircle className="h-5 w-5 text-rose-500 flex-shrink-0 mt-0.5" />
              <p className="text-sm text-rose-600">{error}</p>
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Email Input */}
            <div className="space-y-2">
              <label
                htmlFor="email"
                className="text-sm font-medium text-charcoal"
              >
                Email address
              </label>
              <input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                disabled={isLoading}
                className="w-full rounded-2xl border border-plum-100 bg-paper px-4 py-3 text-sm text-charcoal placeholder:text-charcoal-soft/50 focus:border-plum-300 focus:outline-none disabled:bg-cream-dark disabled:cursor-not-allowed transition-colors"
              />
            </div>

            {/* Password Input */}
            <div className="space-y-2">
              <label
                htmlFor="password"
                className="text-sm font-medium text-charcoal"
              >
                Password
              </label>
              <input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                disabled={isLoading}
                className="w-full rounded-2xl border border-plum-100 bg-paper px-4 py-3 text-sm text-charcoal placeholder:text-charcoal-soft/50 focus:border-plum-300 focus:outline-none disabled:bg-cream-dark disabled:cursor-not-allowed transition-colors"
              />
              {password && (
                <div className="space-y-2">
                  <div className="flex gap-1">
                    <div className={`h-1 flex-1 rounded-full ${color}`} />
                  </div>
                  <p className="text-xs text-charcoal-soft">
                    Strength: <span className="capitalize font-medium">{strength}</span>
                  </p>
                </div>
              )}
            </div>

            {/* Confirm Password Input */}
            <div className="space-y-2">
              <label
                htmlFor="confirm-password"
                className="text-sm font-medium text-charcoal"
              >
                Confirm password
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
              {password && confirmPassword && password === confirmPassword && (
                <div className="flex items-center gap-2 text-xs text-sage-600">
                  <Check className="h-4 w-4" />
                  Passwords match
                </div>
              )}
            </div>

            {/* Terms Checkbox */}
            <div className="flex gap-3">
              <input
                id="terms"
                type="checkbox"
                checked={agreedToTerms}
                onChange={(e) => setAgreedToTerms(e.target.checked)}
                disabled={isLoading}
                className="mt-1 h-4 w-4 cursor-pointer rounded border-plum-200 text-plum-600 focus:ring-plum-500 disabled:cursor-not-allowed"
              />
              <label
                htmlFor="terms"
                className="text-xs text-charcoal-soft cursor-pointer hover:text-charcoal transition-colors"
              >
                I agree to store my data securely and understand THREAD uses end-to-end
                encryption for incident records.
              </label>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isLoading || !agreedToTerms}
              className="w-full rounded-full bg-plum-600 py-3 font-medium text-cream shadow-sm transition-colors hover:bg-plum-700 disabled:bg-plum-300 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {isLoading ? (
                <>
                  <div className="h-4 w-4 animate-spin rounded-full border-2 border-cream border-t-transparent" />
                  Creating account...
                </>
              ) : (
                <>
                  Create account
                  <ChevronRight className="h-4 w-4" />
                </>
              )}
            </button>
          </form>

          {/* Toggle to Login */}
          {onToggleMode && (
            <div className="text-center space-y-3 border-t border-plum-100 pt-6">
              <p className="text-sm text-charcoal-soft">
                Already have an account?
              </p>
              <button
                type="button"
                onClick={onToggleMode}
                disabled={isLoading}
                className="text-sm font-medium text-plum-600 hover:text-plum-700 disabled:text-plum-300 transition-colors"
              >
                Sign in here
              </button>
            </div>
          )}
        </div>
      </Card>
    </div>
  );
}
