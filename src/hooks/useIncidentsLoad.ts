/**
 * Load incidents from Supabase on app startup
 * Progressive enhancement: Loads from database, falls back to localStorage
 * Real-time subscription not yet implemented (Phase 6.4)
 */

import { useEffect, useState } from "react";
import { getIncidents } from "../lib/api/incidents";
import { useAuth } from "../lib/auth/useAuth";
import type { IncidentRecord } from "../types/journal";
import type { DatabaseIncident } from "../lib/types";

interface UseIncidentsLoadState {
  incidents: IncidentRecord[];
  loading: boolean;
  error: Error | null;
  isFromDatabase: boolean; // Track if data came from database or localStorage
}

/**
 * Transform database incident to IncidentRecord format
 * Maps database field names to client field names
 */
function transformDatabaseIncident(dbIncident: DatabaseIncident): IncidentRecord {
  return {
    id: dbIncident.id,
    entryId: dbIncident.entryId || "",
    eventDate: dbIncident.eventDate,
    recordedAt: dbIncident.recordedAt,
    observation: dbIncident.observation,
    interpretation: dbIncident.interpretation || "",
    impact: dbIncident.impact || "",
    evidenceNotes: dbIncident.evidenceNotes || "",
    relatedIncidentIds: [], // Will be populated separately in Phase 6.3B
  };
}

/**
 * Load incidents from Supabase database
 * Returns incidents in IncidentRecord format for use in App.tsx
 */
export function useIncidentsLoad(): UseIncidentsLoadState {
  const { user, isLoading: authLoading } = useAuth();
  const [incidents, setIncidents] = useState<IncidentRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);
  const [isFromDatabase, setIsFromDatabase] = useState(false);

  useEffect(() => {
    // Skip loading if no user or auth not ready
    if (!user || authLoading) {
      return;
    }

    const loadIncidents = async () => {
      try {
        setLoading(true);
        setError(null);

        // Load from Supabase database
        const response = await getIncidents();

        // Handle undefined response (can happen if API not configured)
        if (!response) {
          const err = new Error(
            `Failed to load incidents from database: API returned undefined`
          );
          setError(err);
          console.warn("useIncidentsLoad: Database load failed, localStorage will be used as fallback", err);
          setIsFromDatabase(false);
          return;
        }

        if (response.error) {
          // On error, localStorage will serve as fallback
          // App.tsx initializes from localStorage if load fails
          const err = new Error(
            `Failed to load incidents from database: ${response.error.message}`
          );
          setError(err);
          console.warn("useIncidentsLoad: Database load failed, localStorage will be used as fallback", err);
          setIsFromDatabase(false);
          return;
        }

        if (!response.data || response.data.length === 0) {
          // No incidents in database - that's ok, start fresh
          setIncidents([]);
          setIsFromDatabase(true);
          return;
        }

        // Transform database incidents to IncidentRecord format
        const transformedIncidents: IncidentRecord[] = response.data.map(
          transformDatabaseIncident
        );

        setIncidents(transformedIncidents);
        setIsFromDatabase(true);
      } catch (err) {
        const error = err instanceof Error ? err : new Error(String(err));
        setError(error);
        console.error("useIncidentsLoad: Unexpected error loading incidents", error);
        setIsFromDatabase(false);
      } finally {
        setLoading(false);
      }
    };

    loadIncidents();
  }, [user, authLoading]);

  return {
    incidents,
    loading,
    error,
    isFromDatabase,
  };
}
