/**
 * Incidents API
 * CRUD operations for structured incident records
 */

import { supabase, isSupabaseConfigured } from "../supabase";
import type { DatabaseIncident, IncidentLink, ApiResponse } from "../types";

/**
 * Create a new incident
 */
export async function createIncident(
  entryId: string | undefined,
  eventDate: string,
  observation: string,
  interpretation?: string,
  impact?: string,
  evidenceNotes?: string
): Promise<ApiResponse<DatabaseIncident>> {
  if (!isSupabaseConfigured()) {
    return {
      data: null,
      error: { code: "UNCONFIGURED", message: "Supabase not configured" },
      status: 500,
    };
  }

  const { data, error } = await supabase
    .from("incidents")
    .insert([
      {
        entry_id: entryId,
        event_date: eventDate,
        observation,
        interpretation,
        impact,
        evidence_notes: evidenceNotes || "",
        encrypted: false,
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

  return { data: data as DatabaseIncident, error: null, status: 201 };
}

/**
 * Get all incidents for the current user
 */
export async function getIncidents(): Promise<ApiResponse<DatabaseIncident[]>> {
  if (!isSupabaseConfigured()) {
    return {
      data: null,
      error: { code: "UNCONFIGURED", message: "Supabase not configured" },
      status: 500,
    };
  }

  const { data, error } = await supabase
    .from("incidents")
    .select("*")
    .order("event_date", { ascending: false });

  if (error) {
    return {
      data: null,
      error: { code: error.code, message: error.message },
      status: 400,
    };
  }

  return { data: (data || []) as DatabaseIncident[], error: null, status: 200 };
}

/**
 * Get a single incident by ID
 */
export async function getIncident(id: string): Promise<ApiResponse<DatabaseIncident>> {
  if (!isSupabaseConfigured()) {
    return {
      data: null,
      error: { code: "UNCONFIGURED", message: "Supabase not configured" },
      status: 500,
    };
  }

  const { data, error } = await supabase
    .from("incidents")
    .select("*")
    .eq("id", id)
    .single();

  if (error) {
    return {
      data: null,
      error: { code: error.code, message: error.message },
      status: error.code === "PGRST116" ? 404 : 400,
    };
  }

  return { data: data as DatabaseIncident, error: null, status: 200 };
}

/**
 * Update an incident
 */
export async function updateIncident(
  id: string,
  updates: Partial<Omit<DatabaseIncident, "id" | "userId" | "createdAt">>
): Promise<ApiResponse<DatabaseIncident>> {
  if (!isSupabaseConfigured()) {
    return {
      data: null,
      error: { code: "UNCONFIGURED", message: "Supabase not configured" },
      status: 500,
    };
  }

  const { data, error } = await supabase
    .from("incidents")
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
      error: { code: error.code, message: error.message },
      status: 400,
    };
  }

  return { data: data as DatabaseIncident, error: null, status: 200 };
}

/**
 * Delete an incident
 */
export async function deleteIncident(id: string): Promise<ApiResponse<null>> {
  if (!isSupabaseConfigured()) {
    return {
      data: null,
      error: { code: "UNCONFIGURED", message: "Supabase not configured" },
      status: 500,
    };
  }

  const { error } = await supabase.from("incidents").delete().eq("id", id);

  if (error) {
    return {
      data: null,
      error: { code: error.code, message: error.message },
      status: 400,
    };
  }

  return { data: null, error: null, status: 204 };
}

/**
 * Link two incidents as related
 */
export async function linkIncidents(
  incidentId: string,
  relatedIncidentId: string
): Promise<ApiResponse<IncidentLink>> {
  if (!isSupabaseConfigured()) {
    return {
      data: null,
      error: { code: "UNCONFIGURED", message: "Supabase not configured" },
      status: 500,
    };
  }

  const { data, error } = await supabase
    .from("incident_links")
    .insert([
      {
        incident_id: incidentId,
        related_incident_id: relatedIncidentId,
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

  return { data: data as IncidentLink, error: null, status: 201 };
}

/**
 * Unlink two incidents
 */
export async function unlinkIncidents(
  incidentId: string,
  relatedIncidentId: string
): Promise<ApiResponse<null>> {
  if (!isSupabaseConfigured()) {
    return {
      data: null,
      error: { code: "UNCONFIGURED", message: "Supabase not configured" },
      status: 500,
    };
  }

  const { error } = await supabase
    .from("incident_links")
    .delete()
    .or(
      `and(incident_id.eq.${incidentId},related_incident_id.eq.${relatedIncidentId}),and(incident_id.eq.${relatedIncidentId},related_incident_id.eq.${incidentId})`
    );

  if (error) {
    return {
      data: null,
      error: { code: error.code, message: error.message },
      status: 400,
    };
  }

  return { data: null, error: null, status: 204 };
}

/**
 * Get all incidents linked to a specific incident
 */
export async function getLinkedIncidents(
  incidentId: string
): Promise<ApiResponse<DatabaseIncident[]>> {
  if (!isSupabaseConfigured()) {
    return {
      data: null,
      error: { code: "UNCONFIGURED", message: "Supabase not configured" },
      status: 500,
    };
  }

  const { data, error } = await supabase
    .from("incident_links")
    .select("related_incident_id, incidents:related_incident_id(*)")
    .eq("incident_id", incidentId);

  if (error) {
    return {
      data: null,
      error: { code: error.code, message: error.message },
      status: 400,
    };
  }

  const incidents = (data || []).map((link: any) => link.incidents);
  return { data: incidents as DatabaseIncident[], error: null, status: 200 };
}

/**
 * Get incidents within a date range
 */
export async function getIncidentsByDateRange(
  startDate: string,
  endDate: string
): Promise<ApiResponse<DatabaseIncident[]>> {
  if (!isSupabaseConfigured()) {
    return {
      data: null,
      error: { code: "UNCONFIGURED", message: "Supabase not configured" },
      status: 500,
    };
  }

  const { data, error } = await supabase
    .from("incidents")
    .select("*")
    .gte("event_date", startDate)
    .lte("event_date", endDate)
    .order("event_date", { ascending: false });

  if (error) {
    return {
      data: null,
      error: { code: error.code, message: error.message },
      status: 400,
    };
  }

  return { data: (data || []) as DatabaseIncident[], error: null, status: 200 };
}
