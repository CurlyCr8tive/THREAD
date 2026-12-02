import { useEffect, useRef, useCallback, useState } from 'react';
import { useAuth } from '../lib/auth/useAuth';
import { getLinkedIncidents } from '../lib/api/incidents';
import type { IncidentRecord } from '../types/journal';
import type { DatabaseIncident } from '../lib/types';

interface UseLinkedIncidentsState {
  linkedIncidents: Record<string, IncidentRecord[]>;
  loading: boolean;
  error: Error | null;
}

/**
 * Transform database incident to IncidentRecord format
 */
function transformDatabaseIncident(dbIncident: DatabaseIncident): IncidentRecord {
  return {
    id: dbIncident.id,
    entryId: dbIncident.entryId || '',
    eventDate: dbIncident.eventDate,
    recordedAt: dbIncident.recordedAt,
    observation: dbIncident.observation,
    interpretation: dbIncident.interpretation || '',
    impact: dbIncident.impact || '',
    evidenceNotes: dbIncident.evidenceNotes || '',
    relatedIncidentIds: [],
  };
}

/**
 * Hook for loading linked incidents for each incident in the collection.
 * Fetches related incidents from the incident_links table and maintains a map.
 *
 * Usage:
 * ```tsx
 * const { linkedIncidents, loading, error } = useLinkedIncidents(allIncidents);
 * 
 * // Access linked incidents for a specific incident
 * const relatedIncidents = linkedIncidents['incident-123']; // IncidentRecord[]
 * ```
 *
 * Performance notes:
 * - Loads all linked incidents in parallel using Promise.all()
 * - Caches results to avoid repeated API calls
 * - Only refetches when incidents array changes significantly
 */
export function useLinkedIncidents(incidents: IncidentRecord[]): UseLinkedIncidentsState {
  const { user } = useAuth();
  const [linkedIncidents, setLinkedIncidents] = useState<Record<string, IncidentRecord[]>>({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  // Track which incident IDs we've already loaded linked incidents for
  const loadedIncidentIdsRef = useRef<Set<string>>(new Set());

  const loadLinkedIncidents = useCallback(async () => {
    // Skip if no incidents, no user, or incidents haven't changed significantly
    if (!incidents || incidents.length === 0 || !user) {
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const newIncidentIds = incidents.map(i => i.id);
      const incidentsToLoad = newIncidentIds.filter(id => !loadedIncidentIdsRef.current.has(id));

      // If we've already loaded linked incidents for all these incidents, skip
      if (incidentsToLoad.length === 0) {
        setLoading(false);
        return;
      }

      // Load linked incidents for all incidents in parallel
      const linkedIncidentsMap: Record<string, IncidentRecord[]> = {};

      const results = await Promise.allSettled(
        incidentsToLoad.map(async (incidentId) => {
          try {
            const response = await getLinkedIncidents(incidentId);
            const relatedIncidents = response.data 
              ? response.data.map(transformDatabaseIncident)
              : [];
            return { incidentId, relatedIncidents };
          } catch (err) {
            console.warn(`Failed to load linked incidents for ${incidentId}:`, err);
            return { incidentId, relatedIncidents: [] };
          }
        })
      );

      // Process results and update state
      results.forEach((result) => {
        if (result.status === 'fulfilled') {
          const { incidentId, relatedIncidents } = result.value;
          linkedIncidentsMap[incidentId] = relatedIncidents;
          loadedIncidentIdsRef.current.add(incidentId);
        }
      });

      // Merge new results with existing state
      setLinkedIncidents(prev => ({
        ...prev,
        ...linkedIncidentsMap,
      }));

      setLoading(false);
    } catch (err) {
      const error = err instanceof Error ? err : new Error(String(err));
      setError(error);
      setLoading(false);
      console.error('Error loading linked incidents:', error);
    }
  }, [incidents, user]);

  useEffect(() => {
    loadLinkedIncidents();
  }, [loadLinkedIncidents]);

  return {
    linkedIncidents,
    loading,
    error,
  };
}
