import { useEffect, useRef, useCallback } from 'react';
import { useAuth } from '../lib/auth/useAuth';
import { supabase, isSupabaseConfigured } from '../lib/supabase';
import type { JournalEntry } from '../types/journal';

type ChangeAction = 'INSERT' | 'UPDATE' | 'DELETE';

interface EntryChangePayload {
  entry: JournalEntry;
  action: ChangeAction;
  timestamp: string;
}

interface UseEntriesRealtimeSyncState {
  isSubscribed: boolean;
  error: Error | null;
}

/**
 * Hook for real-time synchronization of journal entries across browser tabs and clients.
 * Subscribes to changes in the journal_entries table in Supabase.
 *
 * Usage:
 * ```tsx
 * const { isSubscribed, error } = useEntriesRealtimeSync((payload) => {
 *   if (payload.action === 'INSERT') {
 *     setJournalEntries(prev => [payload.entry, ...prev]);
 *   } else if (payload.action === 'UPDATE') {
 *     setJournalEntries(prev => prev.map(e => 
 *       e.id === payload.entry.id ? payload.entry : e
 *     ));
 *   } else if (payload.action === 'DELETE') {
 *     setJournalEntries(prev => prev.filter(e => e.id !== payload.entry.id));
 *   }
 * });
 * ```
 */
export function useEntriesRealtimeSync(
  onChangeCallback: (payload: EntryChangePayload) => void
): UseEntriesRealtimeSyncState {
  const { user } = useAuth();
  const subscriptionRef = useRef<any>(null);
  const isSubscribedRef = useRef(false);

  // Track state without re-rendering on subscription changes
  const stateRef = useRef<UseEntriesRealtimeSyncState>({
    isSubscribed: false,
    error: null,
  });

  const handleDatabaseChange = useCallback((payload: any) => {
    try {
      if (!payload.new && !payload.old) {
        return; // Ignore invalid payloads
      }

      const record = payload.new || payload.old;
      const action = payload.eventType as ChangeAction;

      // Transform database record to JournalEntry
      const entry: JournalEntry = {
        id: record.id,
        text: record.text || '',
        createdAt: record.created_at || new Date().toISOString(),
        relationshipTag: record.relationship_tag || null,
        manualTags: record.manual_tags || [],
      };

      onChangeCallback({
        entry,
        action,
        timestamp: new Date().toISOString(),
      });
    } catch (err) {
      console.error('Error processing entry change:', err);
      stateRef.current.error = err instanceof Error ? err : new Error(String(err));
    }
  }, [onChangeCallback]);

  useEffect(() => {
    // Skip if not configured or user not logged in
    if (!isSupabaseConfigured() || !user) {
      isSubscribedRef.current = false;
      stateRef.current.isSubscribed = false;
      return;
    }

    // Set up subscription using Supabase v2 real-time API
    try {
      subscriptionRef.current = supabase
        .channel('public:journal_entries')
        .on(
          'postgres_changes',
          { 
            event: '*',
            schema: 'public',
            table: 'journal_entries',
          },
          handleDatabaseChange
        )
        .subscribe((status: string) => {
          if (status === 'SUBSCRIBED') {
            isSubscribedRef.current = true;
            stateRef.current.isSubscribed = true;
            stateRef.current.error = null;
            console.log('✓ Subscribed to journal_entries changes');
          } else if (status === 'CLOSED') {
            isSubscribedRef.current = false;
            stateRef.current.isSubscribed = false;
            console.log('⊗ Subscription to journal_entries closed');
          }
        });
    } catch (err) {
      const error = err instanceof Error ? err : new Error(String(err));
      stateRef.current.error = error;
      stateRef.current.isSubscribed = false;
      console.error('Failed to subscribe to journal_entries:', error);
    }

    // Cleanup on unmount or auth change
    return () => {
      if (subscriptionRef.current) {
        try {
          subscriptionRef.current.unsubscribe();
          isSubscribedRef.current = false;
          stateRef.current.isSubscribed = false;
        } catch (err) {
          console.error('Error unsubscribing from journal_entries:', err);
        }
      }
    };
  }, [user, handleDatabaseChange]);

  return stateRef.current;
}
