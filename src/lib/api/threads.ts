/**
 * Threads API
 * CRUD operations for confirmed candidate threads
 */

import { supabase, isSupabaseConfigured } from "../supabase";
import type { DatabaseThread, ApiResponse } from "../types";

/**
 * Confirm a candidate thread (create a thread record)
 */
export async function confirmThread(
  entryId: string,
  conceptId: number
): Promise<ApiResponse<DatabaseThread>> {
  if (!isSupabaseConfigured()) {
    return {
      data: null,
      error: { code: "UNCONFIGURED", message: "Supabase not configured" },
      status: 500,
    };
  }

  const { data, error } = await supabase
    .from("threads")
    .insert([
      {
        entry_id: entryId,
        concept_id: conceptId,
        status: "confirmed",
      },
    ])
    .select()
    .single();

  if (error) {
    return {
      data: null,
      error: { code: error.code, message: error.message },
      status: 400,
    };
  }

  return { data: data as DatabaseThread, error: null, status: 201 };
}

/**
 * Dismiss a thread
 */
export async function dismissThread(
  entryId: string,
  conceptId: number
): Promise<ApiResponse<DatabaseThread>> {
  if (!isSupabaseConfigured()) {
    return {
      data: null,
      error: { code: "UNCONFIGURED", message: "Supabase not configured" },
      status: 500,
    };
  }

  const { data, error } = await supabase
    .from("threads")
    .update({ status: "dismissed" })
    .eq("entry_id", entryId)
    .eq("concept_id", conceptId)
    .select()
    .single();

  if (error) {
    return {
      data: null,
      error: { code: error.code, message: error.message },
      status: 400,
    };
  }

  return { data: data as DatabaseThread, error: null, status: 200 };
}

/**
 * Get all confirmed threads for the current user
 */
export async function getThreads(): Promise<ApiResponse<DatabaseThread[]>> {
  if (!isSupabaseConfigured()) {
    return {
      data: null,
      error: { code: "UNCONFIGURED", message: "Supabase not configured" },
      status: 500,
    };
  }

  const { data, error } = await supabase
    .from("threads")
    .select("*")
    .eq("status", "confirmed")
    .order("created_at", { ascending: false });

  if (error) {
    return {
      data: null,
      error: { code: error.code, message: error.message },
      status: 400,
    };
  }

  return { data: (data || []) as DatabaseThread[], error: null, status: 200 };
}

/**
 * Get threads for a specific entry
 */
export async function getThreadsByEntry(entryId: string): Promise<ApiResponse<DatabaseThread[]>> {
  if (!isSupabaseConfigured()) {
    return {
      data: null,
      error: { code: "UNCONFIGURED", message: "Supabase not configured" },
      status: 500,
    };
  }

  const { data, error } = await supabase
    .from("threads")
    .select("*")
    .eq("entry_id", entryId)
    .eq("status", "confirmed");

  if (error) {
    return {
      data: null,
      error: { code: error.code, message: error.message },
      status: 400,
    };
  }

  return { data: (data || []) as DatabaseThread[], error: null, status: 200 };
}

/**
 * Delete a thread
 */
export async function deleteThread(id: string): Promise<ApiResponse<null>> {
  if (!isSupabaseConfigured()) {
    return {
      data: null,
      error: { code: "UNCONFIGURED", message: "Supabase not configured" },
      status: 500,
    };
  }

  const { error } = await supabase.from("threads").delete().eq("id", id);

  if (error) {
    return {
      data: null,
      error: { code: error.code, message: error.message },
      status: 400,
    };
  }

  return { data: null, error: null, status: 204 };
}
