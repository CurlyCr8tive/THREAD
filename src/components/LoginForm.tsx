/**
 * LoginForm Component
 * Form for existing users to sign in
 * Styled consistently with THREAD design system
 */

import { useState } from 'react';
import { ChevronRight, AlertCircle } from 'lucide-react';
import Card from '../components/Card';

interface LoginFormProps {
  onSubmit: (email: string, password: string) => Promise<void>;
  isLoading?: boolean;
  onToggleMode?: () => void;
  onForgotPassword?: () => void;
}

export default function LoginForm({
  onSubmit,
  isLoading = false,
  onToggleMode,
  onForgotPassword,
}: LoginFormProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!email || !password) {
      setError('Please fill in all fields');
      return;
    }

    if (!email.includes('@')) {
      setError('Please enter a valid email');
      return;
    }

    try {
      await onSubmit(email, password);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Sign in failed';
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
              Welcome back
            </h1>
            <p className="text-sm text-charcoal-soft">
              Sign in to continue to THREAD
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
              <div className="flex items-center justify-between">
                <label
                  htmlFor="password"
                  className="text-sm font-medium text-charcoal"
                >
                  Password
                </label>
                {onForgotPassword && (
                  <button
                    type="button"
                    onClick={onForgotPassword}
                    disabled={isLoading}
                    className="text-xs font-medium text-plum-600 hover:text-plum-700 disabled:text-plum-300 transition-colors"
                  >
                    Forgot?
                  </button>
                )}
              </div>
              <input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                disabled={isLoading}
                className="w-full rounded-2xl border border-plum-100 bg-paper px-4 py-3 text-sm text-charcoal placeholder:text-charcoal-soft/50 focus:border-plum-300 focus:outline-none disabled:bg-cream-dark disabled:cursor-not-allowed transition-colors"
              />
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isLoading}
              className="w-full rounded-full bg-plum-600 py-3 font-medium text-cream shadow-sm transition-colors hover:bg-plum-700 disabled:bg-plum-300 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {isLoading ? (
                <>
                  <div className="h-4 w-4 animate-spin rounded-full border-2 border-cream border-t-transparent" />
                  Signing in...
                </>
              ) : (
                <>
                  Sign in
                  <ChevronRight className="h-4 w-4" />
                </>
              )}
            </button>
          </form>

          {/* Toggle to Signup */}
          {onToggleMode && (
            <div className="text-center space-y-3 border-t border-plum-100 pt-6">
              <p className="text-sm text-charcoal-soft">
                Don't have an account?
              </p>
              <button
                type="button"
                onClick={onToggleMode}
                disabled={isLoading}
                className="text-sm font-medium text-plum-600 hover:text-plum-700 disabled:text-plum-300 transition-colors"
              >
                Create one now
              </button>
            </div>
          )}
        </div>
      </Card>
    </div>
  );
}
