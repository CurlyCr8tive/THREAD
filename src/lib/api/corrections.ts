/**
 * User Corrections API
 * Tracking user feedback and corrections to safety detection
 */

import { supabase, isSupabaseConfigured } from "../supabase";
import type { UserCorrection, ApiResponse } from "../types";

/**
 * Record a user correction/feedback for an incident
 */
export async function recordCorrection(
  incidentId: string,
  correctionType: "accept" | "dismiss" | "edit",
  notes?: string
): Promise<ApiResponse<UserCorrection>> {
  if (!isSupabaseConfigured()) {
    return {
      data: null,
      error: { code: "UNCONFIGURED", message: "Supabase not configured" },
      status: 500,
    };
  }

  const { data, error } = await supabase
    .from("user_corrections")
    .insert([
      {
        incident_id: incidentId,
        correction_type: correctionType,
        notes,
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

  return { data: data as UserCorrection, error: null, status: 201 };
}

/**
 * Get all corrections for an incident
 */
export async function getCorrectionsByIncident(
  incidentId: string
): Promise<ApiResponse<UserCorrection[]>> {
  if (!isSupabaseConfigured()) {
    return {
      data: null,
      error: { code: "UNCONFIGURED", message: "Supabase not configured" },
      status: 500,
    };
  }

  const { data, error } = await supabase
    .from("user_corrections")
    .select("*")
    .eq("incident_id", incidentId)
    .order("created_at", { ascending: false });

  if (error) {
    return {
      data: null,
      error: { code: error.code, message: error.message },
      status: 400,
    };
  }

  return { data: (data || []) as UserCorrection[], error: null, status: 200 };
}

/**
 * Get all corrections for the current user
 */
export async function getAllCorrections(): Promise<ApiResponse<UserCorrection[]>> {
  if (!isSupabaseConfigured()) {
    return {
      data: null,
      error: { code: "UNCONFIGURED", message: "Supabase not configured" },
      status: 500,
    };
  }

  const { data, error } = await supabase
    .from("user_corrections")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    return {
      data: null,
      error: { code: error.code, message: error.message },
      status: 400,
    };
  }

  return { data: (data || []) as UserCorrection[], error: null, status: 200 };
}

/**
 * Get correction statistics for the current user
 */
export async function getCorrectionStats(): Promise<
  ApiResponse<{
    totalCorrections: number;
    accepted: number;
    dismissed: number;
    edited: number;
  }>
> {
  if (!isSupabaseConfigured()) {
    return {
      data: null,
      error: { code: "UNCONFIGURED", message: "Supabase not configured" },
      status: 500,
    };
  }

  const { data: corrections, error } = await supabase
    .from("user_corrections")
    .select("correction_type");

  if (error) {
    return {
      data: null,
      error: { code: error.code, message: error.message },
      status: 400,
    };
  }

  const stats = (corrections || []).reduce(
    (acc, corr: any) => {
      acc.totalCorrections++;
      if (corr.correction_type === "accept") acc.accepted++;
      else if (corr.correction_type === "dismiss") acc.dismissed++;
      else if (corr.correction_type === "edit") acc.edited++;
      return acc;
    },
    { totalCorrections: 0, accepted: 0, dismissed: 0, edited: 0 }
  );

  return { data: stats, error: null, status: 200 };
}

/**
 * Delete a correction record
 */
export async function deleteCorrection(id: string): Promise<ApiResponse<null>> {
  if (!isSupabaseConfigured()) {
    return {
      data: null,
      error: { code: "UNCONFIGURED", message: "Supabase not configured" },
      status: 500,
    };
  }

  const { error } = await supabase.from("user_corrections").delete().eq("id", id);

  if (error) {
    return {
      data: null,
      error: { code: error.code, message: error.message },
      status: 400,
    };
  }

  return { data: null, error: null, status: 204 };
}
