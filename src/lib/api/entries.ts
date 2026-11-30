/**
 * Journal Entries API
 * CRUD operations for journal entries
 */

import { supabase, isSupabaseConfigured } from "../supabase";
import type { DatabaseJournalEntry, ApiResponse } from "../types";

/**
 * Create a new journal entry
 */
export async function createEntry(
  text: string,
  relationshipTag?: string,
  manualTags?: number[]
): Promise<ApiResponse<DatabaseJournalEntry>> {
  if (!isSupabaseConfigured()) {
    return {
      data: null,
      error: { code: "UNCONFIGURED", message: "Supabase not configured" },
      status: 500,
    };
  }

  const { data, error } = await supabase
    .from("journal_entries")
    .insert([
      {
        text,
        relationship_tag: relationshipTag,
        manual_tags: manualTags || [],
        encrypted: false,
      },
    ])
    .select()
    .single();

  if (error) {
    return {
      data: null,
      error: {
        code: error.code,
        message: error.message,
      },
      status: 400,
    };
  }

  return { data: data as DatabaseJournalEntry, error: null, status: 201 };
}

/**
 * Get all entries for the current user
 */
export async function getEntries(): Promise<ApiResponse<DatabaseJournalEntry[]>> {
  if (!isSupabaseConfigured()) {
    return {
      data: null,
      error: { code: "UNCONFIGURED", message: "Supabase not configured" },
      status: 500,
    };
  }

  const { data, error } = await supabase
    .from("journal_entries")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    return {
      data: null,
      error: {
        code: error.code,
        message: error.message,
      },
      status: 400,
    };
  }

  return { data: (data || []) as DatabaseJournalEntry[], error: null, status: 200 };
}

/**
 * Get a single entry by ID
 */
export async function getEntry(id: string): Promise<ApiResponse<DatabaseJournalEntry>> {
  if (!isSupabaseConfigured()) {
    return {
      data: null,
      error: { code: "UNCONFIGURED", message: "Supabase not configured" },
      status: 500,
    };
  }

  const { data, error } = await supabase
    .from("journal_entries")
    .select("*")
    .eq("id", id)
    .single();

  if (error) {
    return {
      data: null,
      error: {
        code: error.code,
        message: error.message,
      },
      status: error.code === "PGRST116" ? 404 : 400,
    };
  }

  return { data: data as DatabaseJournalEntry, error: null, status: 200 };
}

/**
 * Update an entry
 */
export async function updateEntry(
  id: string,
  updates: Partial<Omit<DatabaseJournalEntry, "id" | "userId" | "createdAt">>
): Promise<ApiResponse<DatabaseJournalEntry>> {
  if (!isSupabaseConfigured()) {
    return {
      data: null,
      error: { code: "UNCONFIGURED", message: "Supabase not configured" },
      status: 500,
    };
  }

  const { data, error } = await supabase
    .from("journal_entries")
    .update({
      ...updates,
      updated_at: new Date().toISOString(),
    })
    .eq("id", id)
    .select()
    .single();

  if (error) {
    return {
      data: null,
      error: {
        code: error.code,
        message: error.message,
      },
      status: 400,
    };
  }

  return { data: data as DatabaseJournalEntry, error: null, status: 200 };
}

/**
 * Delete an entry (soft delete - could use a deleted_at flag)
 */
export async function deleteEntry(id: string): Promise<ApiResponse<null>> {
  if (!isSupabaseConfigured()) {
    return {
      data: null,
      error: { code: "UNCONFIGURED", message: "Supabase not configured" },
      status: 500,
    };
  }

  const { error } = await supabase.from("journal_entries").delete().eq("id", id);

  if (error) {
    return {
      data: null,
      error: {
        code: error.code,
        message: error.message,
      },
      status: 400,
    };
  }

  return { data: null, error: null, status: 204 };
}

/**
 * Get entries with incidents for a date range
 */
export async function getEntriesWithIncidents(
  startDate: string,
  endDate: string
): Promise<
  ApiResponse<
    Array<DatabaseJournalEntry & { incidents: any[] }>
  >
> {
  if (!isSupabaseConfigured()) {
    return {
      data: null,
      error: { code: "UNCONFIGURED", message: "Supabase not configured" },
      status: 500,
    };
  }

  const { data, error } = await supabase
    .from("journal_entries")
    .select(
      `
      *,
      incidents(*)
    `
    )
    .gte("created_at", startDate)
    .lte("created_at", endDate)
    .order("created_at", { ascending: false });

  if (error) {
    return {
      data: null,
      error: {
        code: error.code,
        message: error.message,
      },
      status: 400,
    };
  }

  return {
    data: (data || []) as Array<DatabaseJournalEntry & { incidents: any[] }>,
    error: null,
    status: 200,
  };
}
