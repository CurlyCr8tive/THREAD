import { useEffect, useRef, useCallback } from 'react';
import { useAuth } from '../lib/auth/useAuth';
import { supabase, isSupabaseConfigured } from '../lib/supabase';
import type { IncidentRecord } from '../types/journal';
import type { DatabaseIncident } from '../lib/types';

type ChangeAction = 'INSERT' | 'UPDATE' | 'DELETE';

interface IncidentChangePayload {
  incident: IncidentRecord;
  action: ChangeAction;
  timestamp: string;
}

interface UseIncidentsRealtimeSyncState {
  isSubscribed: boolean;
  error: Error | null;
}

/**
 * Hook for real-time synchronization of incidents across browser tabs and clients.
 * Subscribes to changes in the incidents table in Supabase.
 *
 * Usage:
 * ```tsx
 * const { isSubscribed, error } = useIncidentsRealtimeSync((payload) => {
 *   if (payload.action === 'INSERT') {
 *     setIncidents(prev => [payload.incident, ...prev]);
 *   } else if (payload.action === 'UPDATE') {
 *     setIncidents(prev => prev.map(i => 
 *       i.id === payload.incident.id ? payload.incident : i
 *     ));
 *   } else if (payload.action === 'DELETE') {
 *     setIncidents(prev => prev.filter(i => i.id !== payload.incident.id));
 *   }
 * });
 * ```
 */
export function useIncidentsRealtimeSync(
  onChangeCallback: (payload: IncidentChangePayload) => void
): UseIncidentsRealtimeSyncState {
  const { user } = useAuth();
  const subscriptionRef = useRef<any>(null);
  const isSubscribedRef = useRef(false);

  // Track state without re-rendering on subscription changes
  const stateRef = useRef<UseIncidentsRealtimeSyncState>({
    isSubscribed: false,
    error: null,
  });

  const handleDatabaseChange = useCallback((payload: any) => {
    try {
      if (!payload.new && !payload.old) {
        return; // Ignore invalid payloads
      }

      const record = payload.new || payload.old as DatabaseIncident;
      const action = payload.eventType as ChangeAction;

      // Transform database record to IncidentRecord
      const incident: IncidentRecord = {
        id: record.id,
        entryId: record.entryId || '',
        eventDate: record.eventDate || '',
        recordedAt: record.recordedAt || new Date().toISOString(),
        observation: record.observation || '',
        interpretation: record.interpretation || '',
        impact: record.impact || '',
        evidenceNotes: record.evidenceNotes || '',
        relatedIncidentIds: [],
      };

      onChangeCallback({
        incident,
        action,
        timestamp: new Date().toISOString(),
      });
    } catch (err) {
      console.error('Error processing incident change:', err);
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
        .channel('public:incidents')
        .on(
          'postgres_changes',
          { 
            event: '*',
            schema: 'public',
            table: 'incidents',
          },
          handleDatabaseChange
        )
        .subscribe((status: string) => {
          if (status === 'SUBSCRIBED') {
            isSubscribedRef.current = true;
            stateRef.current.isSubscribed = true;
            stateRef.current.error = null;
            console.log('✓ Subscribed to incidents changes');
          } else if (status === 'CLOSED') {
            isSubscribedRef.current = false;
            stateRef.current.isSubscribed = false;
            console.log('⊗ Subscription to incidents closed');
          }
        });
    } catch (err) {
      const error = err instanceof Error ? err : new Error(String(err));
      stateRef.current.error = error;
      stateRef.current.isSubscribed = false;
      console.error('Failed to subscribe to incidents:', error);
    }

    // Cleanup on unmount or auth change
    return () => {
      if (subscriptionRef.current) {
        try {
          subscriptionRef.current.unsubscribe();
          isSubscribedRef.current = false;
          stateRef.current.isSubscribed = false;
        } catch (err) {
          console.error('Error unsubscribing from incidents:', err);
        }
      }
    };
  }, [user, handleDatabaseChange]);

  return stateRef.current;
}
