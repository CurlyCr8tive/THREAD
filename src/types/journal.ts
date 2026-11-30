export interface JournalEntry {
  id: string;
  text: string;
  createdAt: string;
  relationshipTag: string | null;
  manualTags: number[];
}

export type ThreadStatus = "pending" | "confirmed" | "dismissed";

export interface CandidateThread {
  id: string;
  entryId: string;
  conceptId: number;
  status: ThreadStatus;
  editedConceptId: number | null;
  /** True when the matched concept's branch is one that should route to
   * the Support Resource Menu instead of a normal ThreadConfirmation card. */
  isSensitiveFlagged: boolean;
}

/** Optional structured incident metadata linked to a JournalEntry.
 * Separates direct observations, interpretation, and impact for clarity.
 * User-created links only; never auto-generated as assertions of connection. */
export interface IncidentRecord {
  id: string;
  entryId: string;
  eventDate: string;
  recordedAt: string;
  observation: string;
  interpretation: string;
  impact: string;
  evidenceNotes: string;
  relatedIncidentIds: string[];
}
