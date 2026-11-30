import type { IncidentRecord } from "../../types/journal";

/**
 * Incident recorder model - handles creation, validation, and linking of incidents.
 * Core principle: Separates observation, interpretation, and impact.
 * Safety: All linking is user-explicit; no auto-generated connections.
 */

// ============================================================================
// Types & Interfaces
// ============================================================================

export interface CreateIncidentInput {
  entryId: string;
  eventDate?: string; // ISO date or empty
  observation: string;
  interpretation: string;
  impact: string;
  evidenceNotes: string;
}

export interface UpdateIncidentInput {
  eventDate?: string;
  observation?: string;
  interpretation?: string;
  impact?: string;
  evidenceNotes?: string;
}

export interface IncidentValidationError {
  field: string;
  message: string;
}

// ============================================================================
// Incident Creation & Validation
// ============================================================================

/**
 * Generate a unique incident ID
 */
export function generateIncidentId(): string {
  return `incident-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

/**
 * Validate incident input
 * Returns array of errors; empty array = valid
 */
export function validateIncidentInput(
  input: CreateIncidentInput
): IncidentValidationError[] {
  const errors: IncidentValidationError[] = [];

  // entryId is required
  if (!input.entryId?.trim()) {
    errors.push({ field: "entryId", message: "Entry ID is required" });
  }

  // eventDate is optional but must be valid ISO if provided
  const trimmedEventDate = input.eventDate?.trim() || "";
  if (trimmedEventDate) {
    if (!isValidISODate(trimmedEventDate)) {
      errors.push({
        field: "eventDate",
        message: "Event date must be in YYYY-MM-DD format or empty",
      });
    }
  }

  // At least one field (observation, interpretation, impact, evidence) should be non-empty
  const hasContent =
    input.observation?.trim() ||
    input.interpretation?.trim() ||
    input.impact?.trim() ||
    input.evidenceNotes?.trim();

  if (!hasContent) {
    errors.push({
      field: "content",
      message: "At least one field (observation, interpretation, impact, or evidence) is required",
    });
  }

  return errors;
}

/**
 * Check if string is valid ISO date (YYYY-MM-DD)
 */
export function isValidISODate(dateString: string): boolean {
  if (!dateString || typeof dateString !== "string") return false;

  const isoRegex = /^\d{4}-\d{2}-\d{2}$/;
  if (!isoRegex.test(dateString)) return false;

  // Parse date without timezone adjustment
  const [year, month, day] = dateString.split("-").map(Number);
  
  // Validate ranges
  if (month < 1 || month > 12 || day < 1 || day > 31) return false;
  
  // Check for actual date validity (handles Feb 30, etc.)
  const date = new Date(year, month - 1, day);
  return date.getFullYear() === year && date.getMonth() === month - 1 && date.getDate() === day;
}

/**
 * Create a new incident record
 * Throws if validation fails
 */
export function createIncident(input: CreateIncidentInput): IncidentRecord {
  const errors = validateIncidentInput(input);
  if (errors.length > 0) {
    throw new Error(`Incident validation failed: ${errors[0].message}`);
  }

  return {
    id: generateIncidentId(),
    entryId: input.entryId.trim(),
    eventDate: input.eventDate?.trim() || "",
    recordedAt: new Date().toISOString(),
    observation: input.observation?.trim() || "",
    interpretation: input.interpretation?.trim() || "",
    impact: input.impact?.trim() || "",
    evidenceNotes: input.evidenceNotes?.trim() || "",
    relatedIncidentIds: [],
  };
}

// ============================================================================
// Incident Updates
// ============================================================================

/**
 * Update an existing incident record
 * User corrections override all system suggestions
 */
export function updateIncident(
  incident: IncidentRecord,
  updates: UpdateIncidentInput
): IncidentRecord {
  const updated = { ...incident };

  if (updates.eventDate !== undefined) {
    if (updates.eventDate && !isValidISODate(updates.eventDate)) {
      throw new Error("Event date must be in YYYY-MM-DD format or empty");
    }
    updated.eventDate = updates.eventDate?.trim() || "";
  }

  if (updates.observation !== undefined) {
    updated.observation = updates.observation?.trim() || "";
  }

  if (updates.interpretation !== undefined) {
    updated.interpretation = updates.interpretation?.trim() || "";
  }

  if (updates.impact !== undefined) {
    updated.impact = updates.impact?.trim() || "";
  }

  if (updates.evidenceNotes !== undefined) {
    updated.evidenceNotes = updates.evidenceNotes?.trim() || "";
  }

  return updated;
}

// ============================================================================
// Incident Linking (User-Explicit Only)
// ============================================================================

/**
 * Link two incidents together
 * Creates bidirectional link: incident A points to B, and B points to A
 * User must explicitly request this; no auto-linking ever
 */
export function linkIncidents(
  incidentA: IncidentRecord,
  incidentB: IncidentRecord
): [IncidentRecord, IncidentRecord] {
  // Safety: prevent self-links and duplicates
  if (incidentA.id === incidentB.id) {
    throw new Error("Cannot link an incident to itself");
  }

  if (incidentA.relatedIncidentIds.includes(incidentB.id)) {
    throw new Error("Incidents are already linked");
  }

  const updatedA = {
    ...incidentA,
    relatedIncidentIds: [
      ...incidentA.relatedIncidentIds,
      incidentB.id,
    ],
  };

  const updatedB = {
    ...incidentB,
    relatedIncidentIds: [
      ...incidentB.relatedIncidentIds,
      incidentA.id,
    ],
  };

  return [updatedA, updatedB];
}

/**
 * Unlink two incidents (remove bidirectional link)
 */
export function unlinkIncidents(
  incidentA: IncidentRecord,
  incidentB: IncidentRecord
): [IncidentRecord, IncidentRecord] {
  const updatedA = {
    ...incidentA,
    relatedIncidentIds: incidentA.relatedIncidentIds.filter(
      (id) => id !== incidentB.id
    ),
  };

  const updatedB = {
    ...incidentB,
    relatedIncidentIds: incidentB.relatedIncidentIds.filter(
      (id) => id !== incidentA.id
    ),
  };

  return [updatedA, updatedB];
}

/**
 * Get all incidents linked to this incident
 * Requires incidents map for lookup
 */
export function getLinkedIncidents(
  incident: IncidentRecord,
  allIncidents: IncidentRecord[]
): IncidentRecord[] {
  return allIncidents.filter((other) =>
    incident.relatedIncidentIds.includes(other.id)
  );
}

// ============================================================================
// Content Extraction & Display Helpers
// ============================================================================

/**
 * Extract all searchable text from an incident
 * Used by PatternSupport to analyze incidents in addition to entries
 */
export function extractIncidentContent(incident: IncidentRecord): string {
  return [
    incident.observation,
    incident.interpretation,
    incident.impact,
    incident.evidenceNotes,
  ]
    .filter(Boolean)
    .join(" ");
}

/**
 * Check if incident has content (non-empty field)
 */
export function hasIncidentContent(incident: IncidentRecord): boolean {
  return !!(
    incident.observation ||
    incident.interpretation ||
    incident.impact ||
    incident.evidenceNotes
  );
}

/**
 * Format incident for display
 * Returns object with display-ready strings
 */
export function formatIncidentDisplay(incident: IncidentRecord): {
  eventDate: string;
  observation: string;
  interpretation: string;
  impact: string;
  evidenceNotes: string;
  linkedCount: number;
} {
  return {
    eventDate: incident.eventDate ? formatISODate(incident.eventDate) : "Date not specified",
    observation: incident.observation || "(No observations recorded)",
    interpretation: incident.interpretation || "(No interpretation recorded)",
    impact: incident.impact || "(No impact recorded)",
    evidenceNotes: incident.evidenceNotes || "(No evidence notes)",
    linkedCount: incident.relatedIncidentIds.length,
  };
}

/**
 * Format ISO date to readable string
 * "2026-11-15" → "November 15, 2026"
 */
export function formatISODate(isoDate: string): string {
  if (!isoDate) return "";

  try {
    const [year, month, day] = isoDate.split("-").map(Number);
    const date = new Date(year, month - 1, day);
    return date.toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  } catch {
    return isoDate;
  }
}

// ============================================================================
// Safety Checks
// ============================================================================

/**
 * Verify that incident does NOT contain perpetrator names or coordination claims
 * This is a safety check; production should use more robust content moderation
 */
export function checkIncidentForUnsafeLanguage(
  incident: IncidentRecord
): string[] {
  const warnings: string[] = [];

  // Check for language suggesting auto-inference of coordination
  const coordinationPhrases = [
    "coordinated",
    "planned against me",
    "conspiracy",
    "working together",
    "orchestrated",
  ];

  const allText = extractIncidentContent(incident).toLowerCase();
  for (const phrase of coordinationPhrases) {
    if (allText.includes(phrase)) {
      warnings.push(
        `Possible coordination language detected: "${phrase}" - consider whether this is verified or inferred`
      );
    }
  }

  return warnings;
}

/**
 * Remind user: incident observations should be factual, not interpretive
 */
export function getObservationFeedback(observation: string): string | null {
  if (!observation) return null;

  // Check for interpretation-like language in observation field
  const interpretiveMarkers = [
    "probably",
    "likely",
    "think",
    "believe",
    "suppose",
    "i'm sure",
    "obviously",
    "clearly",
    "must have",
  ];

  const lowerObs = observation.toLowerCase();
  for (const marker of interpretiveMarkers) {
    if (lowerObs.includes(marker)) {
      return `Your observation field contains interpretive language ("${marker}"). Consider moving this to the "Your interpretation" field for clarity.`;
    }
  }

  return null;
}
