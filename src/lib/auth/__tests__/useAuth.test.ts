/**
 * Authentication Tests
 * Tests for useAuth hook and authentication functionality
 */

import { describe, it, expect, beforeEach, vi } from 'vitest';
import { renderHook, act, waitFor } from '@testing-library/react';
import { useAuth } from '../useAuth';
import * as supabaseModule from '../../supabase';

// Mock Supabase
vi.mock('../../supabase', () => ({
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

describe('useAuth Hook', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    // Re-establish the isSupabaseConfigured mock after clearing
    vi.mocked(supabaseModule.isSupabaseConfigured).mockReturnValue(true);
  });

  describe('Authentication State', () => {
    it('should initialize with no user', async () => {
      const mockGetSession = vi.fn().mockResolvedValue({
        data: { session: null },
      });

      vi.mocked(supabaseModule.supabase.auth.getSession).mockImplementation(
        mockGetSession
      );
      vi.mocked(supabaseModule.supabase.auth.onAuthStateChange).mockReturnValue(
        { data: { subscription: { unsubscribe: vi.fn() } } } as any
      );

      const { result } = renderHook(() => useAuth());

      expect(result.current.isLoading).toBe(true);
      expect(result.current.isAuthenticated).toBe(false);
      expect(result.current.user).toBe(null);

      await waitFor(() => {
        expect(result.current.isLoading).toBe(false);
      });
    });

    it('should detect authenticated user', async () => {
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

      const mockGetSession = vi.fn().mockResolvedValue({
        data: { session: { user: mockUser } },
      });

      vi.mocked(supabaseModule.supabase.auth.getSession).mockImplementation(
        mockGetSession
      );
      vi.mocked(supabaseModule.supabase.auth.onAuthStateChange).mockReturnValue(
        { data: { subscription: { unsubscribe: vi.fn() } } } as any
      );

      const { result } = renderHook(() => useAuth());

      await waitFor(() => {
        expect(result.current.isLoading).toBe(false);
        expect(result.current.isAuthenticated).toBe(true);
        expect(result.current.user?.email).toBe('test@example.com');
      });
    });

    it('should track loading state during operations', async () => {
      vi.mocked(supabaseModule.supabase.auth.getSession).mockResolvedValue({
        data: { session: null },
      });
      vi.mocked(supabaseModule.supabase.auth.onAuthStateChange).mockReturnValue(
        { data: { subscription: { unsubscribe: vi.fn() } } } as any
      );

      const { result } = renderHook(() => useAuth());

      await waitFor(() => {
        expect(result.current.isLoading).toBe(false);
      });

      // Simulate sign in
      vi.mocked(supabaseModule.supabase.auth.signInWithPassword).mockResolvedValue(
        {
          data: { user: { id: 'user-123', email: 'test@example.com' } },
          error: null,
        } as any
      );

      await act(async () => {
        const promise = result.current.signIn('test@example.com', 'password123');
        await promise;
      });

      // After operation completes, loading should be false
      await waitFor(() => {
        expect(result.current.isLoading).toBe(false);
      });
    });
  });

  describe('Sign Up', () => {
    it('should successfully sign up a new user', async () => {
      vi.mocked(supabaseModule.supabase.auth.getSession).mockResolvedValue({
        data: { session: null },
      });
      vi.mocked(supabaseModule.supabase.auth.onAuthStateChange).mockReturnValue(
        { data: { subscription: { unsubscribe: vi.fn() } } } as any
      );

      const mockUser = { id: 'user-456', email: 'newuser@example.com' };
      vi.mocked(supabaseModule.supabase.auth.signUp).mockResolvedValue({
        data: { user: mockUser },
        error: null,
      } as any);

      const { result } = renderHook(() => useAuth());

      await waitFor(() => {
        expect(result.current.isLoading).toBe(false);
      });

      await act(async () => {
        await result.current.signUp('newuser@example.com', 'SecurePass123');
      });

      expect(result.current.user?.email).toBe('newuser@example.com');
      expect(result.current.error).toBe(null);
    });

    it('should handle sign up errors', async () => {
      vi.mocked(supabaseModule.supabase.auth.getSession).mockResolvedValue({
        data: { session: null },
      });
      vi.mocked(supabaseModule.supabase.auth.onAuthStateChange).mockReturnValue(
        { data: { subscription: { unsubscribe: vi.fn() } } } as any
      );

      vi.mocked(supabaseModule.supabase.auth.signUp).mockResolvedValue({
        data: null,
        error: { message: 'Email already exists' },
      } as any);

      const { result } = renderHook(() => useAuth());

      await waitFor(() => {
        expect(result.current.isLoading).toBe(false);
      });

      await act(async () => {
        try {
          await result.current.signUp('existing@example.com', 'Password123');
        } catch {
          // Error expected
        }
      });

      expect(result.current.error).toBeTruthy();
    });

    it('should send email redirect during sign up', async () => {
      vi.mocked(supabaseModule.supabase.auth.getSession).mockResolvedValue({
        data: { session: null },
      });
      vi.mocked(supabaseModule.supabase.auth.onAuthStateChange).mockReturnValue(
        { data: { subscription: { unsubscribe: vi.fn() } } } as any
      );

      vi.mocked(supabaseModule.supabase.auth.signUp).mockResolvedValue({
        data: { user: { id: 'user-789', email: 'test@example.com' } },
        error: null,
      } as any);

      const { result } = renderHook(() => useAuth());

      await waitFor(() => {
        expect(result.current.isLoading).toBe(false);
      });

      await act(async () => {
        await result.current.signUp('test@example.com', 'Password123');
      });

      expect(supabaseModule.supabase.auth.signUp).toHaveBeenCalledWith(
        expect.objectContaining({
          email: 'test@example.com',
          options: expect.objectContaining({
            emailRedirectTo: expect.stringContaining(window.location.origin),
          }),
        })
      );
    });
  });

  describe('Sign In', () => {
    it('should successfully sign in a user', async () => {
      vi.mocked(supabaseModule.supabase.auth.getSession).mockResolvedValue({
        data: { session: null },
      });
      vi.mocked(supabaseModule.supabase.auth.onAuthStateChange).mockReturnValue(
        { data: { subscription: { unsubscribe: vi.fn() } } } as any
      );

      const mockUser = { id: 'user-123', email: 'test@example.com' };
      vi.mocked(supabaseModule.supabase.auth.signInWithPassword).mockResolvedValue(
        {
          data: { user: mockUser },
          error: null,
        } as any
      );

      const { result } = renderHook(() => useAuth());

      await waitFor(() => {
        expect(result.current.isLoading).toBe(false);
      });

      await act(async () => {
        await result.current.signIn('test@example.com', 'password123');
      });

      expect(result.current.isAuthenticated).toBe(true);
      expect(result.current.user?.email).toBe('test@example.com');
      expect(result.current.error).toBe(null);
    });

    it('should handle sign in errors', async () => {
      vi.mocked(supabaseModule.supabase.auth.getSession).mockResolvedValue({
        data: { session: null },
      });
      vi.mocked(supabaseModule.supabase.auth.onAuthStateChange).mockReturnValue(
        { data: { subscription: { unsubscribe: vi.fn() } } } as any
      );

      vi.mocked(supabaseModule.supabase.auth.signInWithPassword).mockResolvedValue(
        {
          data: null,
          error: { message: 'Invalid login credentials' },
        } as any
      );

      const { result } = renderHook(() => useAuth());

      await waitFor(() => {
        expect(result.current.isLoading).toBe(false);
      });

      await act(async () => {
        try {
          await result.current.signIn('test@example.com', 'wrongpassword');
        } catch {
          // Error expected
        }
      });

      expect(result.current.error).toBeTruthy();
      expect(result.current.isAuthenticated).toBe(false);
    });
  });

  describe('Sign Out', () => {
    it('should successfully sign out', async () => {
      const mockUser = { id: 'user-123', email: 'test@example.com' };
      vi.mocked(supabaseModule.supabase.auth.getSession).mockResolvedValue({
        data: { session: { user: mockUser } },
      });
      vi.mocked(supabaseModule.supabase.auth.onAuthStateChange).mockReturnValue(
        { data: { subscription: { unsubscribe: vi.fn() } } } as any
      );
      vi.mocked(supabaseModule.supabase.auth.signOut).mockResolvedValue({
        error: null,
      } as any);

      const { result } = renderHook(() => useAuth());

      await waitFor(() => {
        expect(result.current.isAuthenticated).toBe(true);
      });

      await act(async () => {
        await result.current.signOut();
      });

      expect(result.current.isAuthenticated).toBe(false);
      expect(result.current.user).toBe(null);
    });

    it('should handle sign out errors', async () => {
      vi.mocked(supabaseModule.supabase.auth.getSession).mockResolvedValue({
        data: { session: null },
      });
      vi.mocked(supabaseModule.supabase.auth.onAuthStateChange).mockReturnValue(
        { data: { subscription: { unsubscribe: vi.fn() } } } as any
      );

      vi.mocked(supabaseModule.supabase.auth.signOut).mockResolvedValue({
        error: { message: 'Sign out failed' },
      } as any);

      const { result } = renderHook(() => useAuth());

      await waitFor(() => {
        expect(result.current.isLoading).toBe(false);
      });

      await act(async () => {
        try {
          await result.current.signOut();
        } catch {
          // Error expected
        }
      });

      expect(result.current.error).toBeTruthy();
    });
  });

  describe('Error Handling', () => {
    it('should clear errors manually', async () => {
      vi.mocked(supabaseModule.supabase.auth.getSession).mockResolvedValue({
        data: { session: null },
      });
      vi.mocked(supabaseModule.supabase.auth.onAuthStateChange).mockReturnValue(
        { data: { subscription: { unsubscribe: vi.fn() } } } as any
      );

      vi.mocked(supabaseModule.supabase.auth.signInWithPassword).mockResolvedValue(
        {
          data: null,
          error: { message: 'Invalid credentials' },
        } as any
      );

      const { result } = renderHook(() => useAuth());

      await waitFor(() => {
        expect(result.current.isLoading).toBe(false);
      });

      await act(async () => {
        try {
          await result.current.signIn('test@example.com', 'wrong');
        } catch {
          // Error expected
        }
      });

      expect(result.current.error).toBeTruthy();

      act(() => {
        result.current.clearError();
      });

      expect(result.current.error).toBe(null);
    });

    it('should handle Supabase not configured', async () => {
      vi.mocked(supabaseModule.isSupabaseConfigured).mockReturnValue(false);
      vi.mocked(supabaseModule.supabase.auth.onAuthStateChange).mockReturnValue(
        { data: { subscription: { unsubscribe: vi.fn() } } } as any
      );

      const { result } = renderHook(() => useAuth());

      await waitFor(() => {
        expect(result.current.isLoading).toBe(false);
      });

      expect(result.current.error).toBeTruthy();
      expect(result.current.error).toContain('Supabase not configured');
    });
  });

  describe('Auth State Changes', () => {
    it('should setup auth listener without errors', async () => {
      vi.mocked(supabaseModule.supabase.auth.getSession).mockResolvedValue({
        data: { session: null },
      });
      
      vi.mocked(supabaseModule.supabase.auth.onAuthStateChange).mockReturnValue({
        data: { subscription: { unsubscribe: vi.fn() } },
      } as any);

      const { result } = renderHook(() => useAuth());

      await waitFor(() => {
        expect(result.current.isLoading).toBe(false);
      });

      // Basic assertion: hook initialized without errors
      expect(result.current.user).toBe(null);
      expect(result.current.error).toBe(null);
    });
  });
});
