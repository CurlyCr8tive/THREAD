/**
 * AuthGuard Component
 * Protects routes by requiring authentication
 * Shows landing page if user is not authenticated
 * Shows login/signup if user chooses to sign in
 */

import { useState } from 'react';
import { useAuth } from '../lib/auth/useAuth';
import LandingPage from '../pages/LandingPage';
import LoginForm from './LoginForm';
import SignupForm from './SignupForm';
import type { ReactNode } from 'react';

interface AuthGuardProps {
  children: ReactNode;
  fallback?: ReactNode;
}

type AuthMode = 'landing' | 'login' | 'signup';

export default function AuthGuard({
  children,
  fallback,
}: AuthGuardProps) {
  const { isAuthenticated, isLoading, signIn, signUp } = useAuth();
  const [authMode, setAuthMode] = useState<AuthMode>('landing');

  // Show loading state
  if (isLoading) {
    return (
      <div className="min-h-screen bg-cream flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="inline-flex h-12 w-12 animate-spin rounded-full border-4 border-plum-200 border-t-plum-600" />
          <p className="text-sm text-charcoal-soft">Loading...</p>
        </div>
      </div>
    );
  }

  // If authenticated, show children
  if (isAuthenticated) {
    return <>{children}</>;
  }

  // If fallback provided and not authenticated, show it
  if (fallback) {
    return <>{fallback}</>;
  }

  // Show different auth screens based on mode
  if (authMode === 'landing') {
    return (
      <LandingPage 
        onGetStarted={() => setAuthMode('signup')}
      />
    );
  }

  return authMode === 'login' ? (
    <LoginForm
      onSubmit={signIn}
      onToggleMode={() => setAuthMode('signup')}
    />
  ) : (
    <SignupForm
      onSubmit={signUp}
      onToggleMode={() => setAuthMode('login')}
    />
  );
}
