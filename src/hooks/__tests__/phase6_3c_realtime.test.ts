/**
 * Phase 6.3C: Real-Time Sync & Linked Incidents Tests
 * Tests for real-time synchronization hooks and linked incidents loading
 */

import { describe, it, expect, beforeEach, vi, afterEach } from 'vitest';
import { renderHook, act, waitFor } from '@testing-library/react';
import { useEntriesRealtimeSync } from '../useEntriesRealtimeSync';
import { useIncidentsRealtimeSync } from '../useIncidentsRealtimeSync';
import { useLinkedIncidents } from '../useLinkedIncidents';
import * as supabaseModule from '../../lib/supabase';
import * as authModule from '../../lib/auth/useAuth';
import * as incidentsApi from '../../lib/api/incidents';
import type { JournalEntry, IncidentRecord } from '../../types/journal';
import type { DatabaseIncident } from '../../lib/types';

// ============================================================================
// Mock Setup
// ============================================================================

vi.mock('../../lib/supabase');
vi.mock('../../lib/auth/useAuth');
vi.mock('../../lib/api/incidents');

const mockSupabase = supabaseModule as any;
const mockAuth = authModule as any;
const mockIncidentsApi = incidentsApi as any;

// ============================================================================
// useEntriesRealtimeSync Tests
// ============================================================================

describe('Phase 6.3C: useEntriesRealtimeSync Hook', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    
    // Mock Supabase configuration
    mockSupabase.isSupabaseConfigured.mockReturnValue(true);
    
    // Mock auth
    mockAuth.useAuth.mockReturnValue({
      user: { id: 'user-123', email: 'test@example.com' },
      isLoading: false,
      signOut: vi.fn(),
      signIn: vi.fn(),
      signUp: vi.fn(),
    });

    // Mock Supabase real-time subscription
    mockSupabase.supabase.channel.mockReturnValue({
      on: vi.fn().mockReturnThis(),
      subscribe: vi.fn().mockReturnValue({
        unsubscribe: vi.fn(),
      }),
      unsubscribe: vi.fn(),
    });
  });

  it('should initialize with not subscribed and no error', () => {
    const callback = vi.fn();
    const { result } = renderHook(() => useEntriesRealtimeSync(callback));

    expect(result.current.isSubscribed).toBe(false);
    expect(result.current.error).toBe(null);
  });

  it('should skip subscription if user not logged in', () => {
    mockAuth.useAuth.mockReturnValue({
      user: null,
      isLoading: false,
    });

    const callback = vi.fn();
    renderHook(() => useEntriesRealtimeSync(callback));

    expect(mockSupabase.supabase.channel).not.toHaveBeenCalled();
  });

  it('should skip subscription if Supabase not configured', () => {
    mockSupabase.isSupabaseConfigured.mockReturnValue(false);

    const callback = vi.fn();
    renderHook(() => useEntriesRealtimeSync(callback));

    expect(mockSupabase.supabase.channel).not.toHaveBeenCalled();
  });

  it('should set up subscription with correct table and event filter', () => {
    const callback = vi.fn();
    const mockOn = vi.fn().mockReturnThis();
    
    mockSupabase.supabase.channel.mockReturnValue({
      on: mockOn,
      subscribe: vi.fn().mockReturnValue({
        unsubscribe: vi.fn(),
      }),
    });

    renderHook(() => useEntriesRealtimeSync(callback));

    expect(mockSupabase.supabase.channel).toHaveBeenCalledWith('public:journal_entries');
    expect(mockOn).toHaveBeenCalledWith(
      'postgres_changes',
      { 
        event: '*',
        schema: 'public',
        table: 'journal_entries',
      },
      expect.any(Function)
    );
  });

  it('should call callback with INSERT action on new entry', () => {
    const callback = vi.fn();
    let subscriptionCallback: any;

    const mockOn = vi.fn((event: string, config: any, cb: any) => {
      subscriptionCallback = cb;
      return { subscribe: vi.fn().mockReturnValue({ unsubscribe: vi.fn() }) };
    });

    mockSupabase.supabase.channel.mockReturnValue({
      on: mockOn,
      subscribe: vi.fn().mockReturnValue({
        unsubscribe: vi.fn(),
      }),
    });

    renderHook(() => useEntriesRealtimeSync(callback));

    const newEntry = {
      id: 'entry-123',
      text: 'Test entry',
      created_at: '2024-01-01T00:00:00Z',
      relationship_tag: null,
      manual_tags: [],
    };

    act(() => {
      subscriptionCallback({
        eventType: 'INSERT',
        new: newEntry,
      });
    });

    expect(callback).toHaveBeenCalledWith(
      expect.objectContaining({
        action: 'INSERT',
        entry: expect.objectContaining({
          id: 'entry-123',
          text: 'Test entry',
        }),
      })
    );
  });

  it('should handle UPDATE action', () => {
    const callback = vi.fn();
    let subscriptionCallback: any;

    const mockOn = vi.fn((event: string, config: any, cb: any) => {
      subscriptionCallback = cb;
      return { subscribe: vi.fn().mockReturnValue({ unsubscribe: vi.fn() }) };
    });

    mockSupabase.supabase.channel.mockReturnValue({
      on: mockOn,
      subscribe: vi.fn().mockReturnValue({
        unsubscribe: vi.fn(),
      }),
    });

    renderHook(() => useEntriesRealtimeSync(callback));

    const updatedEntry = {
      id: 'entry-123',
      text: 'Updated entry',
      created_at: '2024-01-01T00:00:00Z',
      relationship_tag: 'work',
      manual_tags: [1, 2],
    };

    act(() => {
      subscriptionCallback({
        eventType: 'UPDATE',
        new: updatedEntry,
      });
    });

    expect(callback).toHaveBeenCalledWith(
      expect.objectContaining({
        action: 'UPDATE',
        entry: expect.objectContaining({
          text: 'Updated entry',
        }),
      })
    );
  });

  it('should handle DELETE action', () => {
    const callback = vi.fn();
    let subscriptionCallback: any;

    const mockOn = vi.fn((event: string, config: any, cb: any) => {
      subscriptionCallback = cb;
      return { subscribe: vi.fn().mockReturnValue({ unsubscribe: vi.fn() }) };
    });

    mockSupabase.supabase.channel.mockReturnValue({
      on: mockOn,
      subscribe: vi.fn().mockReturnValue({
        unsubscribe: vi.fn(),
      }),
    });

    renderHook(() => useEntriesRealtimeSync(callback));

    act(() => {
      subscriptionCallback({
        eventType: 'DELETE',
        old: { id: 'entry-123' },
      });
    });

    expect(callback).toHaveBeenCalledWith(
      expect.objectContaining({
        action: 'DELETE',
      })
    );
  });

  it('should clean up subscription on unmount', () => {
    const callback = vi.fn();
    const mockUnsubscribe = vi.fn();

    mockSupabase.supabase.channel.mockReturnValue({
      on: vi.fn().mockReturnThis(),
      subscribe: vi.fn().mockReturnValue({
        unsubscribe: mockUnsubscribe,
      }),
    });

    const { unmount } = renderHook(() => useEntriesRealtimeSync(callback));

    unmount();

    expect(mockUnsubscribe).toHaveBeenCalled();
  });
});

// ============================================================================
// useIncidentsRealtimeSync Tests
// ============================================================================

describe('Phase 6.3C: useIncidentsRealtimeSync Hook', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    
    mockSupabase.isSupabaseConfigured.mockReturnValue(true);
    
    mockAuth.useAuth.mockReturnValue({
      user: { id: 'user-123', email: 'test@example.com' },
      isLoading: false,
    });

    mockSupabase.supabase.channel.mockReturnValue({
      on: vi.fn().mockReturnThis(),
      subscribe: vi.fn().mockReturnValue({
        unsubscribe: vi.fn(),
      }),
      unsubscribe: vi.fn(),
    });
  });

  it('should initialize with not subscribed and no error', () => {
    const callback = vi.fn();
    const { result } = renderHook(() => useIncidentsRealtimeSync(callback));

    expect(result.current.isSubscribed).toBe(false);
    expect(result.current.error).toBe(null);
  });

  it('should set up incidents subscription with correct table', () => {
    const callback = vi.fn();
    const mockOn = vi.fn().mockReturnThis();
    
    mockSupabase.supabase.channel.mockReturnValue({
      on: mockOn,
      subscribe: vi.fn().mockReturnValue({
        unsubscribe: vi.fn(),
      }),
    });

    renderHook(() => useIncidentsRealtimeSync(callback));

    expect(mockSupabase.supabase.channel).toHaveBeenCalledWith('public:incidents');
    expect(mockOn).toHaveBeenCalledWith(
      'postgres_changes',
      { 
        event: '*',
        schema: 'public',
        table: 'incidents',
      },
      expect.any(Function)
    );
  });

  it('should handle incident INSERT action', () => {
    const callback = vi.fn();
    let subscriptionCallback: any;

    const mockOn = vi.fn((event: string, config: any, cb: any) => {
      subscriptionCallback = cb;
      return { subscribe: vi.fn().mockReturnValue({ unsubscribe: vi.fn() }) };
    });

    mockSupabase.supabase.channel.mockReturnValue({
      on: mockOn,
      subscribe: vi.fn().mockReturnValue({
        unsubscribe: vi.fn(),
      }),
    });

    renderHook(() => useIncidentsRealtimeSync(callback));

    const newIncident = {
      id: 'incident-123',
      entryId: 'entry-123',
      eventDate: '2024-01-01',
      recordedAt: '2024-01-02T00:00:00Z',
      observation: 'Something happened',
      interpretation: 'My interpretation',
      impact: 'It affected me',
      evidenceNotes: 'Some evidence',
    };

    act(() => {
      subscriptionCallback({
        eventType: 'INSERT',
        new: newIncident,
      });
    });

    expect(callback).toHaveBeenCalledWith(
      expect.objectContaining({
        action: 'INSERT',
        incident: expect.objectContaining({
          id: 'incident-123',
          observation: 'Something happened',
        }),
      })
    );
  });
});

// ============================================================================
// useLinkedIncidents Tests
// ============================================================================

describe('Phase 6.3C: useLinkedIncidents Hook', () => {
  const mockIncident1: IncidentRecord = {
    id: 'incident-1',
    entryId: 'entry-1',
    eventDate: '2024-01-01',
    recordedAt: '2024-01-02T00:00:00Z',
    observation: 'First incident',
    interpretation: 'Interpretation 1',
    impact: 'Impact 1',
    evidenceNotes: 'Evidence 1',
    relatedIncidentIds: [],
  };

  const mockIncident2: IncidentRecord = {
    id: 'incident-2',
    entryId: 'entry-2',
    eventDate: '2024-01-05',
    recordedAt: '2024-01-06T00:00:00Z',
    observation: 'Second incident',
    interpretation: 'Interpretation 2',
    impact: 'Impact 2',
    evidenceNotes: 'Evidence 2',
    relatedIncidentIds: [],
  };

  const mockLinkedIncident: DatabaseIncident = {
    id: 'incident-2',
    userId: 'user-123',
    entryId: 'entry-2',
    eventDate: '2024-01-05',
    recordedAt: '2024-01-06T00:00:00Z',
    observation: 'Second incident',
    interpretation: 'Interpretation 2',
    impact: 'Impact 2',
    evidenceNotes: 'Evidence 2',
    createdAt: '2024-01-06T00:00:00Z',
    updatedAt: '2024-01-06T00:00:00Z',
    encrypted: false,
  };

  beforeEach(() => {
    vi.clearAllMocks();

    mockAuth.useAuth.mockReturnValue({
      user: { id: 'user-123', email: 'test@example.com' },
      isLoading: false,
    });

    mockIncidentsApi.getLinkedIncidents.mockResolvedValue({
      data: [mockLinkedIncident],
      error: null,
      status: 200,
    });
  });

  it('should initialize with empty linked incidents', () => {
    const { result } = renderHook(() => useLinkedIncidents([]));

    expect(result.current.linkedIncidents).toEqual({});
    expect(result.current.loading).toBe(false);
    expect(result.current.error).toBe(null);
  });

  it('should skip loading if no incidents provided', async () => {
    const { result } = renderHook(() => useLinkedIncidents([]));

    await waitFor(() => {
      expect(result.current.linkedIncidents).toEqual({});
    });

    expect(mockIncidentsApi.getLinkedIncidents).not.toHaveBeenCalled();
  });

  it('should skip loading if user not logged in', async () => {
    mockAuth.useAuth.mockReturnValue({
      user: null,
      isLoading: false,
    });

    const { result } = renderHook(() => useLinkedIncidents([mockIncident1]));

    await waitFor(() => {
      expect(result.current.linkedIncidents).toEqual({});
    });

    expect(mockIncidentsApi.getLinkedIncidents).not.toHaveBeenCalled();
  });

  it('should load linked incidents for provided incidents', async () => {
    const { result } = renderHook(() => useLinkedIncidents([mockIncident1, mockIncident2]));

    await waitFor(() => {
      expect(result.current.linkedIncidents).not.toEqual({});
    });

    expect(mockIncidentsApi.getLinkedIncidents).toHaveBeenCalledWith('incident-1');
    expect(mockIncidentsApi.getLinkedIncidents).toHaveBeenCalledWith('incident-2');
  });

  it('should map linked incidents correctly', async () => {
    const { result } = renderHook(() => useLinkedIncidents([mockIncident1]));

    await waitFor(() => {
      expect(result.current.linkedIncidents['incident-1']).toBeDefined();
    });

    const linked = result.current.linkedIncidents['incident-1'];
    expect(Array.isArray(linked)).toBe(true);
    if (linked.length > 0) {
      expect(linked[0].observation).toBe('Second incident');
    }
  });

  it('should cache results to avoid reloading', async () => {
    const { result, rerender } = renderHook(
      ({ incidents }: { incidents: IncidentRecord[] }) => useLinkedIncidents(incidents),
      { initialProps: { incidents: [mockIncident1] } }
    );

    await waitFor(() => {
      expect(result.current.linkedIncidents['incident-1']).toBeDefined();
    });

    const callCount = mockIncidentsApi.getLinkedIncidents.mock.calls.length;

    // Rerender with same incidents
    rerender({ incidents: [mockIncident1] });

    await waitFor(() => {
      // Should not call API again for same incident
      expect(mockIncidentsApi.getLinkedIncidents.mock.calls.length).toBe(callCount);
    });
  });

  it('should handle API errors gracefully', async () => {
    mockIncidentsApi.getLinkedIncidents.mockRejectedValue(
      new Error('API Error')
    );

    const { result } = renderHook(() => useLinkedIncidents([mockIncident1]));

    await waitFor(() => {
      // Should have empty array for failed incidents
      expect(result.current.linkedIncidents['incident-1']).toEqual([]);
    });
  });

  it('should handle response with null data', async () => {
    mockIncidentsApi.getLinkedIncidents.mockResolvedValue({
      data: null,
      error: null,
      status: 200,
    });

    const { result } = renderHook(() => useLinkedIncidents([mockIncident1]));

    await waitFor(() => {
      expect(result.current.linkedIncidents['incident-1']).toEqual([]);
    });
  });

  it('should load only new incidents on subsequent renders', async () => {
    const { result, rerender } = renderHook(
      ({ incidents }: { incidents: IncidentRecord[] }) => useLinkedIncidents(incidents),
      { initialProps: { incidents: [mockIncident1] } }
    );

    await waitFor(() => {
      expect(result.current.linkedIncidents['incident-1']).toBeDefined();
    });

    const callCount = mockIncidentsApi.getLinkedIncidents.mock.calls.length;

    // Add new incident
    const newIncident: IncidentRecord = {
      ...mockIncident2,
      id: 'incident-3',
    };

    rerender({ incidents: [mockIncident1, newIncident] });

    await waitFor(() => {
      expect(result.current.linkedIncidents['incident-3']).toBeDefined();
    });

    // Should only call API for new incident
    expect(mockIncidentsApi.getLinkedIncidents.mock.calls.length).toBeGreaterThan(callCount);
    expect(mockIncidentsApi.getLinkedIncidents).toHaveBeenCalledWith('incident-3');
  });
});
