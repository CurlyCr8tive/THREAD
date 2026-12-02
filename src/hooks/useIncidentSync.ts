/**
 * useIncidentSync Hook
 * Handles incident creation and synchronization with Supabase
 */

import { useCallback } from "react";
import {
  createIncident as apiCreateIncident,
  updateIncident as apiUpdateIncident,
} from "../lib/api/incidents";
import { useServerSync } from "./useServerSync";
import type { CreateIncidentInput, UpdateIncidentInput } from "../features/incidentRecorder/model";

export function useIncidentSync() {
  const { isLoading, error, execute, clearError, reset } = useServerSync<any>();

  const createIncident = useCallback(
    async (data: CreateIncidentInput): Promise<boolean> => {
      const result = await execute(async () => {
        // Extract entryId from the data object (may be undefined)
        const entryId = data.entryId as string | undefined;
        return await apiCreateIncident(
          entryId,
          data.eventDate || new Date().toISOString().split('T')[0],
          data.observation,
          data.interpretation,
          data.impact,
          data.evidenceNotes
        );
      });

      return result !== null;
    },
    [execute]
  );

  const updateIncident = useCallback(
    async (incidentId: string, updates: UpdateIncidentInput): Promise<boolean> => {
      const result = await execute(async () => {
        // Convert UpdateIncidentInput to database format
        const dbUpdates: Record<string, any> = {};
        if (updates.eventDate) dbUpdates.event_date = updates.eventDate;
        if (updates.observation) dbUpdates.observation = updates.observation;
        if (updates.interpretation !== undefined)
          dbUpdates.interpretation = updates.interpretation;
        if (updates.impact !== undefined) dbUpdates.impact = updates.impact;
        if (updates.evidenceNotes !== undefined)
          dbUpdates.evidence_notes = updates.evidenceNotes;

        return await apiUpdateIncident(incidentId, dbUpdates);
      });

      return result !== null;
    },
    [execute]
  );

  return {
    isLoading,
    error,
    clearError,
    reset,
    createIncident,
    updateIncident,
  };
}
