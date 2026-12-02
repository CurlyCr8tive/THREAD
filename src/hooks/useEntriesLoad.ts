/**
 * Load journal entries from Supabase on app startup
 * Progressive enhancement: Loads from database, falls back to localStorage
 * Real-time subscription not yet implemented (Phase 6.4)
 */

import { useEffect, useState } from "react";
import { getEntries } from "../lib/api/entries";
import { useAuth } from "../lib/auth/useAuth";
import type { JournalEntry } from "../types/journal";
import type { DatabaseJournalEntry } from "../lib/types";

interface UseEntriesLoadState {
  entries: JournalEntry[];
  loading: boolean;
  error: Error | null;
  isFromDatabase: boolean; // Track if data came from database or localStorage
}

/**
 * Load journal entries from Supabase database
 * Returns entries in JournalEntry format for use in App.tsx
 */
export function useEntriesLoad(): UseEntriesLoadState {
  const { user, isLoading: authLoading } = useAuth();
  const [entries, setEntries] = useState<JournalEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);
  const [isFromDatabase, setIsFromDatabase] = useState(false);

  useEffect(() => {
    // Skip loading if no user or auth not ready
    if (!user || authLoading) {
      return;
    }

    const loadEntries = async () => {
      try {
        setLoading(true);
        setError(null);

        // Load from Supabase database
        const response = await getEntries();

        // Handle undefined response (can happen if API not configured)
        if (!response) {
          const err = new Error(
            `Failed to load entries from database: API returned undefined`
          );
          setError(err);
          console.warn("useEntriesLoad: Database load failed, localStorage will be used as fallback", err);
          setIsFromDatabase(false);
          return;
        }

        if (response.error) {
          // On error, localStorage will serve as fallback
          // App.tsx initializes from localStorage if load fails
          const err = new Error(
            `Failed to load entries from database: ${response.error.message}`
          );
          setError(err);
          console.warn("useEntriesLoad: Database load failed, localStorage will be used as fallback", err);
          setIsFromDatabase(false);
          return;
        }

        if (!response.data || response.data.length === 0) {
          // No entries in database - that's ok, start fresh
          setEntries([]);
          setIsFromDatabase(true);
          return;
        }

        // Transform database entries to JournalEntry format
        const transformedEntries: JournalEntry[] = response.data.map(
          (dbEntry: DatabaseJournalEntry) => ({
            id: dbEntry.id,
            text: dbEntry.text,
            createdAt: dbEntry.createdAt,
            relationshipTag: dbEntry.relationshipTag || null,
            manualTags: dbEntry.manualTags || [],
          })
        );

        setEntries(transformedEntries);
        setIsFromDatabase(true);
      } catch (err) {
        const error = err instanceof Error ? err : new Error(String(err));
        setError(error);
        console.error("useEntriesLoad: Unexpected error loading entries", error);
        setIsFromDatabase(false);
      } finally {
        setLoading(false);
      }
    };

    loadEntries();
  }, [user, authLoading]);

  return {
    entries,
    loading,
    error,
    isFromDatabase,
  };
}
