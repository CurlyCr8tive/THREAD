/**
 * useEntrySync Hook
 * Handles journal entry creation and synchronization with Supabase
 */

import { useCallback } from "react";
import { createEntry } from "../lib/api/entries";
import { useServerSync } from "./useServerSync";
import type { JournalEntry } from "../types/journal";

export function useEntrySync() {
  const { isLoading, error, execute, clearError, reset } = useServerSync<any>();

  const saveEntry = useCallback(
    async (entry: JournalEntry): Promise<boolean> => {
      const result = await execute(async () => {
        return await createEntry(
          entry.text,
          entry.relationshipTag || undefined,
          entry.manualTags
        );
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
    saveEntry,
  };
}
