// TEMPORARY: naive keyword matching standing in for the real Behavior
// Classification Agent (see Systems & Requirements doc, AI System
// Architecture). Replace this whole file when that agent is built -
// nothing here should be treated as real classification logic.
//
// Note on entryId/id: this function only takes entryText, so it has no
// way to know which entry it's being generated for. It fills `entryId`
// with an empty string and `id` with a freshly generated id as
// placeholders - the caller (wherever an entry is saved) is responsible
// for overwriting `entryId` with the real entry id before storing or
// displaying the candidate.

import { getAllConcepts, getConceptById } from "./usePsychologyIndex";
import type { CandidateThread } from "../types/journal";

// Branches that must never be presented as an ordinary suggestion - a
// match here routes to the Support Resource Menu instead of a normal
// ThreadConfirmation card. Confirmed against psychologyIndex.json:
// Reproductive Coercion and Spiritual Abuse / Religious Trauma both have
// branch "Coercive Control" already, so they're covered without a
// separate entry.
export const SENSITIVE_BRANCHES = ["Coercive Control", "Trauma Psychology"];

function generateId(): string {
  return `candidate-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

// Word-boundary matching rather than raw substring - "time" as a bare
// substring would match inside "the first time this has happened" and
// surface a nonsensical concept. Still naive, just not that naive.
function tagAppearsIn(haystack: string, tag: string): boolean {
  const needle = escapeRegExp(tag.replace(/_/g, " "));
  return new RegExp(`\\b${needle}\\b`, "i").test(haystack);
}

// A single incidental word match (e.g. "time" inside "the first time this
// has happened") isn't enough signal to surface a suggestion - better to
// stay quiet than offer something that doesn't hold up. Two-plus hits
// only, still just naive keyword counting either way.
const MIN_TAG_HITS = 2;

export function generateCandidateThread(entryText: string): CandidateThread | null {
  let bestConceptId: number | null = null;
  let bestHits = 0;

  for (const concept of getAllConcepts()) {
    const hits = concept.tags.filter((tag) => tagAppearsIn(entryText, tag)).length;

    if (hits > bestHits) {
      bestHits = hits;
      bestConceptId = concept.id;
    }
  }

  if (bestConceptId === null || bestHits < MIN_TAG_HITS) return null;

  const concept = getConceptById(bestConceptId);
  const isSensitiveFlagged = concept ? SENSITIVE_BRANCHES.includes(concept.branch) : false;

  return {
    id: generateId(),
    entryId: "",
    conceptId: bestConceptId,
    status: "pending",
    editedConceptId: null,
    isSensitiveFlagged,
  };
}
