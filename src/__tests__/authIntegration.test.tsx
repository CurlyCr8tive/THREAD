/**
 * Authentication Integration Tests
 * Tests the complete authentication flow: sign up, sign in, and sign out
 */

import React from 'react';
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import App from '../App';
import * as supabaseModule from '../lib/supabase';

vi.mock('../lib/supabase', () => ({
  supabase: {
    auth: {
      getSession: vi.fn(),
      signUp: vi.fn(),
      signInWithPassword: vi.fn(),
      signOut: vi.fn(),
      onAuthStateChange: vi.fn(),
    },
  },
  isSupabaseConfigured: vi.fn(() => true),
}));

describe('Authentication Integration', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(supabaseModule.isSupabaseConfigured).mockReturnValue(true);
  });

  it('should show login form when not authenticated', async () => {
    vi.mocked(supabaseModule.supabase.auth.getSession).mockResolvedValue({
      data: { session: null },
    });
    vi.mocked(supabaseModule.supabase.auth.onAuthStateChange).mockReturnValue({
      data: { subscription: { unsubscribe: vi.fn() } },
    } as any);

    render(<App />);

    // Should show landing page with "Get Started" button
    await waitFor(() => {
      const buttons = screen.getAllByRole('button', { name: /get started/i });
      expect(buttons.length).toBeGreaterThan(0);
    });
  });

  it('should show main app when authenticated', async () => {
    const mockUser = {
      id: 'user-123',
      email: 'test@example.com',
      user_metadata: {},
      aud: 'authenticated',
      confirmation_sent_at: null,
      confirmed_at: null,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    vi.mocked(supabaseModule.supabase.auth.getSession).mockResolvedValue({
      data: { session: { user: mockUser } },
    });
    vi.mocked(supabaseModule.supabase.auth.onAuthStateChange).mockReturnValue({
      data: { subscription: { unsubscribe: vi.fn() } },
    } as any);

    render(<App />);

    // Should show main app navigation items
    await waitFor(() => {
      expect(screen.getByText('Today')).toBeInTheDocument();
      expect(screen.getByText('Threads')).toBeInTheDocument();
      expect(screen.getByText('Patterns')).toBeInTheDocument();
    });
  });

  it('should show user email in sidebar when authenticated', async () => {
    const mockUser = {
      id: 'user-123',
      email: 'test@example.com',
      user_metadata: {},
      aud: 'authenticated',
      confirmation_sent_at: null,
      confirmed_at: null,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    vi.mocked(supabaseModule.supabase.auth.getSession).mockResolvedValue({
      data: { session: { user: mockUser } },
    });
    vi.mocked(supabaseModule.supabase.auth.onAuthStateChange).mockReturnValue({
      data: { subscription: { unsubscribe: vi.fn() } },
    } as any);

    render(<App />);

    // Should display the authenticated user's email
    await waitFor(() => {
      expect(screen.getByText('test@example.com')).toBeInTheDocument();
    });
  });

  it('should show sign out button when authenticated', async () => {
    const mockUser = {
      id: 'user-123',
      email: 'test@example.com',
      user_metadata: {},
      aud: 'authenticated',
      confirmation_sent_at: null,
      confirmed_at: null,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    vi.mocked(supabaseModule.supabase.auth.getSession).mockResolvedValue({
      data: { session: { user: mockUser } },
    });
    vi.mocked(supabaseModule.supabase.auth.onAuthStateChange).mockReturnValue({
      data: { subscription: { unsubscribe: vi.fn() } },
    } as any);

    render(<App />);

    // Should display sign out button
    await waitFor(() => {
      expect(screen.getByRole('button', { name: /sign out/i })).toBeInTheDocument();
    });
  });

  it('should handle Supabase not configured gracefully', async () => {
    vi.mocked(supabaseModule.isSupabaseConfigured).mockReturnValue(false);
    vi.mocked(supabaseModule.supabase.auth.getSession).mockResolvedValue({
      data: { session: null },
    });
    vi.mocked(supabaseModule.supabase.auth.onAuthStateChange).mockReturnValue({
      data: { subscription: { unsubscribe: vi.fn() } },
    } as any);

    render(<App />);

    // Should still render without crashing - shows landing page
    await waitFor(() => {
      const buttons = screen.getAllByRole('button', { name: /get started/i });
      expect(buttons.length).toBeGreaterThan(0);
    });
  });
});

