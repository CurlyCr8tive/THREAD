/**
 * AuthGuard Component
 * Protects routes by requiring authentication
 * Shows landing page → login/signup → introduction tutorial
 */

import { useState } from 'react';
import { useAuth } from '../lib/auth/useAuth';
import LandingPage from '../pages/LandingPage';
import LoginForm from './LoginForm';
import SignupForm from './SignupForm';
import PasswordResetForm from './PasswordResetForm';
import Introduction from '../pages/Introduction';
import type { ReactNode } from 'react';

interface AuthGuardProps {
  children: ReactNode;
  fallback?: ReactNode;
}

type AuthMode = 'landing' | 'login' | 'signup' | 'password-reset' | 'introduction';

export default function AuthGuard({
  children,
  fallback,
}: AuthGuardProps) {
  const { isAuthenticated, isLoading, signIn, signUp } = useAuth();
  const [authMode, setAuthMode] = useState<AuthMode>('landing');
  const [isNewUser, setIsNewUser] = useState(false);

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

  // If authenticated and completed introduction, show children
  if (isAuthenticated && !isNewUser) {
    return <>{children}</>;
  }

  // If authenticated but new user, show introduction
  if (isAuthenticated && isNewUser) {
    return (
      <Introduction
        onComplete={() => setIsNewUser(false)}
      />
    );
  }

  // If fallback provided and not authenticated, show it
  if (fallback) {
    return <>{fallback}</>;
  }

  // Show landing page first
  if (authMode === 'landing') {
    return (
      <LandingPage
        onBecomeWeaver={() => setAuthMode('signup')}
        onContinueWeaving={() => setAuthMode('login')}
      />
    );
  }

  // Show auth forms
  const handleSignupComplete = async (email: string, password: string) => {
    await signUp(email, password);
    setIsNewUser(true);
  };

  return authMode === 'login' ? (
    <LoginForm
      onSubmit={signIn}
      onToggleMode={() => setAuthMode('signup')}
      onForgotPassword={() => setAuthMode('password-reset')}
    />
  ) : authMode === 'password-reset' ? (
    <PasswordResetForm
      onBack={() => setAuthMode('login')}
    />
  ) : (
    <SignupForm
      onSubmit={handleSignupComplete}
      onToggleMode={() => setAuthMode('login')}
    />
  );
}
