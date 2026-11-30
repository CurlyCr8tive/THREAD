import { describe, it, expect, beforeEach } from "vitest";
import type { IncidentRecord } from "../../types/journal";
import {
  generateIncidentId,
  validateIncidentInput,
  isValidISODate,
  createIncident,
  updateIncident,
  linkIncidents,
  unlinkIncidents,
  getLinkedIncidents,
  extractIncidentContent,
  hasIncidentContent,
  formatIncidentDisplay,
  formatISODate,
  checkIncidentForUnsafeLanguage,
  getObservationFeedback,
} from "../model";

describe("Incident Recorder Model", () => {
  // =========================================================================
  // ID Generation
  // =========================================================================

  describe("generateIncidentId", () => {
    it("should generate unique IDs", () => {
      const id1 = generateIncidentId();
      const id2 = generateIncidentId();
      expect(id1).not.toBe(id2);
    });

    it("should start with 'incident-'", () => {
      const id = generateIncidentId();
      expect(id).toMatch(/^incident-/);
    });
  });

  // =========================================================================
  // Date Validation
  // =========================================================================

  describe("isValidISODate", () => {
    it("should accept valid ISO dates", () => {
      expect(isValidISODate("2026-11-15")).toBe(true);
      expect(isValidISODate("2000-01-01")).toBe(true);
      expect(isValidISODate("2099-12-31")).toBe(true);
    });

    it("should reject invalid formats", () => {
      expect(isValidISODate("11/15/2026")).toBe(false);
      expect(isValidISODate("15-11-2026")).toBe(false);
      expect(isValidISODate("Nov 15 2026")).toBe(false);
    });

    it("should reject empty strings", () => {
      expect(isValidISODate("")).toBe(false);
    });

    it("should reject invalid dates", () => {
      expect(isValidISODate("2026-02-30")).toBe(false); // Feb 30 doesn't exist
      expect(isValidISODate("2026-13-01")).toBe(false); // Month 13 doesn't exist
    });

    it("should reject non-strings", () => {
      expect(isValidISODate(null as any)).toBe(false);
      expect(isValidISODate(undefined as any)).toBe(false);
    });
  });

  // =========================================================================
  // Validation
  // =========================================================================

  describe("validateIncidentInput", () => {
    it("should accept valid incident with all fields", () => {
      const input = {
        entryId: "entry-123",
        eventDate: "2026-11-15",
        observation: "They interrupted my presentation",
        interpretation: "This was intentional",
        impact: "I felt embarrassed",
        evidenceNotes: "Recording available",
      };
      const errors = validateIncidentInput(input);
      expect(errors).toHaveLength(0);
    });

    it("should accept incident with partial fields", () => {
      const input = {
        entryId: "entry-123",
        observation: "They interrupted my presentation",
        interpretation: "",
        impact: "",
        evidenceNotes: "",
      };
      const errors = validateIncidentInput(input);
      expect(errors).toHaveLength(0);
    });

    it("should require entryId", () => {
      const input = {
        entryId: "",
        observation: "Some observation",
        interpretation: "",
        impact: "",
        evidenceNotes: "",
      };
      const errors = validateIncidentInput(input);
      expect(errors).toContainEqual(
        expect.objectContaining({ field: "entryId" })
      );
    });

    it("should require at least one content field", () => {
      const input = {
        entryId: "entry-123",
        eventDate: "2026-11-15",
        observation: "",
        interpretation: "",
        impact: "",
        evidenceNotes: "",
      };
      const errors = validateIncidentInput(input);
      expect(errors).toContainEqual(
        expect.objectContaining({ field: "content" })
      );
    });

    it("should validate eventDate format", () => {
      const input = {
        entryId: "entry-123",
        eventDate: "invalid-date",
        observation: "Some observation",
        interpretation: "",
        impact: "",
        evidenceNotes: "",
      };
      const errors = validateIncidentInput(input);
      expect(errors).toContainEqual(
        expect.objectContaining({ field: "eventDate" })
      );
    });

    it("should allow empty eventDate", () => {
      const input = {
        entryId: "entry-123",
        eventDate: "",
        observation: "Some observation",
        interpretation: "",
        impact: "",
        evidenceNotes: "",
      };
      const errors = validateIncidentInput(input);
      expect(errors.filter((e) => e.field === "eventDate")).toHaveLength(0);
    });
  });

  // =========================================================================
  // Incident Creation
  // =========================================================================

  describe("createIncident", () => {
    it("should create incident with all fields", () => {
      const input = {
        entryId: "entry-123",
        eventDate: "2026-11-15",
        observation: "They interrupted my presentation",
        interpretation: "This was intentional",
        impact: "I felt embarrassed",
        evidenceNotes: "Recording available",
      };
      const incident = createIncident(input);

      expect(incident.id).toMatch(/^incident-/);
      expect(incident.entryId).toBe("entry-123");
      expect(incident.eventDate).toBe("2026-11-15");
      expect(incident.observation).toBe("They interrupted my presentation");
      expect(incident.interpretation).toBe("This was intentional");
      expect(incident.impact).toBe("I felt embarrassed");
      expect(incident.evidenceNotes).toBe("Recording available");
      expect(incident.relatedIncidentIds).toEqual([]);
    });

    it("should trim whitespace", () => {
      const input = {
        entryId: "  entry-123  ",
        eventDate: "  2026-11-15  ",
        observation: "  Some observation  ",
        interpretation: "",
        impact: "",
        evidenceNotes: "",
      };
      const incident = createIncident(input);

      expect(incident.entryId).toBe("entry-123");
      expect(incident.eventDate).toBe("2026-11-15");
      expect(incident.observation).toBe("Some observation");
    });

    it("should set recordedAt timestamp", () => {
      const before = new Date().toISOString();
      const input = {
        entryId: "entry-123",
        observation: "Some observation",
        interpretation: "",
        impact: "",
        evidenceNotes: "",
      };
      const incident = createIncident(input);
      const after = new Date().toISOString();

      expect(new Date(incident.recordedAt).getTime()).toBeGreaterThanOrEqual(
        new Date(before).getTime()
      );
      expect(new Date(incident.recordedAt).getTime()).toBeLessThanOrEqual(
        new Date(after).getTime()
      );
    });

    it("should throw on invalid input", () => {
      const input = {
        entryId: "",
        observation: "",
        interpretation: "",
        impact: "",
        evidenceNotes: "",
      };
      expect(() => createIncident(input)).toThrow();
    });
  });

  // =========================================================================
  // Incident Updates
  // =========================================================================

  describe("updateIncident", () => {
    let incident: IncidentRecord;

    beforeEach(() => {
      incident = createIncident({
        entryId: "entry-123",
        eventDate: "2026-11-15",
        observation: "Original observation",
        interpretation: "Original interpretation",
        impact: "Original impact",
        evidenceNotes: "Original evidence",
      });
    });

    it("should update individual fields", () => {
      const updated = updateIncident(incident, {
        observation: "Updated observation",
      });

      expect(updated.observation).toBe("Updated observation");
      expect(updated.interpretation).toBe("Original interpretation");
      expect(updated.id).toBe(incident.id);
    });

    it("should update eventDate", () => {
      const updated = updateIncident(incident, {
        eventDate: "2026-12-20",
      });

      expect(updated.eventDate).toBe("2026-12-20");
    });

    it("should clear eventDate when empty", () => {
      const updated = updateIncident(incident, {
        eventDate: "",
      });

      expect(updated.eventDate).toBe("");
    });

    it("should not mutate original incident", () => {
      const updated = updateIncident(incident, {
        observation: "Updated observation",
      });

      expect(incident.observation).toBe("Original observation");
      expect(updated.observation).toBe("Updated observation");
    });

    it("should validate eventDate format on update", () => {
      expect(() =>
        updateIncident(incident, {
          eventDate: "invalid-date",
        })
      ).toThrow();
    });
  });

  // =========================================================================
  // Incident Linking
  // =========================================================================

  describe("linkIncidents", () => {
    let incident1: IncidentRecord;
    let incident2: IncidentRecord;

    beforeEach(() => {
      incident1 = createIncident({
        entryId: "entry-1",
        observation: "Incident 1",
        interpretation: "",
        impact: "",
        evidenceNotes: "",
      });

      incident2 = createIncident({
        entryId: "entry-2",
        observation: "Incident 2",
        interpretation: "",
        impact: "",
        evidenceNotes: "",
      });
    });

    it("should create bidirectional link", () => {
      const [updated1, updated2] = linkIncidents(incident1, incident2);

      expect(updated1.relatedIncidentIds).toContain(incident2.id);
      expect(updated2.relatedIncidentIds).toContain(incident1.id);
    });

    it("should prevent self-linking", () => {
      expect(() => linkIncidents(incident1, incident1)).toThrow(
        "Cannot link an incident to itself"
      );
    });

    it("should prevent duplicate links", () => {
      const [updated1, updated2] = linkIncidents(incident1, incident2);

      expect(() => linkIncidents(updated1, updated2)).toThrow(
        "Incidents are already linked"
      );
    });

    it("should not mutate originals", () => {
      linkIncidents(incident1, incident2);

      expect(incident1.relatedIncidentIds).toHaveLength(0);
      expect(incident2.relatedIncidentIds).toHaveLength(0);
    });
  });

  describe("unlinkIncidents", () => {
    let incident1: IncidentRecord;
    let incident2: IncidentRecord;

    beforeEach(() => {
      incident1 = createIncident({
        entryId: "entry-1",
        observation: "Incident 1",
        interpretation: "",
        impact: "",
        evidenceNotes: "",
      });

      incident2 = createIncident({
        entryId: "entry-2",
        observation: "Incident 2",
        interpretation: "",
        impact: "",
        evidenceNotes: "",
      });

      [incident1, incident2] = linkIncidents(incident1, incident2);
    });

    it("should remove bidirectional link", () => {
      const [updated1, updated2] = unlinkIncidents(incident1, incident2);

      expect(updated1.relatedIncidentIds).not.toContain(incident2.id);
      expect(updated2.relatedIncidentIds).not.toContain(incident1.id);
    });

    it("should handle unlinking when already unlinked", () => {
      const [unlinked1, unlinked2] = unlinkIncidents(incident1, incident2);
      const [reUnlinked1, reUnlinked2] = unlinkIncidents(
        unlinked1,
        unlinked2
      );

      expect(reUnlinked1.relatedIncidentIds).toHaveLength(0);
      expect(reUnlinked2.relatedIncidentIds).toHaveLength(0);
    });
  });

  describe("getLinkedIncidents", () => {
    it("should return all linked incidents", () => {
      const incident1 = createIncident({
        entryId: "entry-1",
        observation: "Incident 1",
        interpretation: "",
        impact: "",
        evidenceNotes: "",
      });

      const incident2 = createIncident({
        entryId: "entry-2",
        observation: "Incident 2",
        interpretation: "",
        impact: "",
        evidenceNotes: "",
      });

      const incident3 = createIncident({
        entryId: "entry-3",
        observation: "Incident 3",
        interpretation: "",
        impact: "",
        evidenceNotes: "",
      });

      const [updated1, updated2] = linkIncidents(incident1, incident2);
      const linked = getLinkedIncidents(updated1, [
        updated1,
        updated2,
        incident3,
      ]);

      expect(linked).toHaveLength(1);
      expect(linked[0].id).toBe(incident2.id);
    });

    it("should return empty array when no links", () => {
      const incident1 = createIncident({
        entryId: "entry-1",
        observation: "Incident 1",
        interpretation: "",
        impact: "",
        evidenceNotes: "",
      });

      const linked = getLinkedIncidents(incident1, [incident1]);

      expect(linked).toHaveLength(0);
    });
  });

  // =========================================================================
  // Content Extraction
  // =========================================================================

  describe("extractIncidentContent", () => {
    it("should combine all text fields", () => {
      const incident = createIncident({
        entryId: "entry-1",
        observation: "Observation text",
        interpretation: "Interpretation text",
        impact: "Impact text",
        evidenceNotes: "Evidence text",
      });

      const content = extractIncidentContent(incident);

      expect(content).toContain("Observation text");
      expect(content).toContain("Interpretation text");
      expect(content).toContain("Impact text");
      expect(content).toContain("Evidence text");
    });

    it("should skip empty fields", () => {
      const incident = createIncident({
        entryId: "entry-1",
        observation: "Only this",
        interpretation: "",
        impact: "",
        evidenceNotes: "",
      });

      const content = extractIncidentContent(incident);

      expect(content.trim()).toBe("Only this");
    });
  });

  describe("hasIncidentContent", () => {
    it("should return true when any field has content", () => {
      const incident = createIncident({
        entryId: "entry-1",
        observation: "Some observation",
        interpretation: "",
        impact: "",
        evidenceNotes: "",
      });

      expect(hasIncidentContent(incident)).toBe(true);
    });

    it("should return false when all fields empty", () => {
      const incident: IncidentRecord = {
        id: "incident-1",
        entryId: "entry-1",
        eventDate: "",
        recordedAt: new Date().toISOString(),
        observation: "",
        interpretation: "",
        impact: "",
        evidenceNotes: "",
        relatedIncidentIds: [],
      };

      expect(hasIncidentContent(incident)).toBe(false);
    });
  });

  // =========================================================================
  // Display Formatting
  // =========================================================================

  describe("formatISODate", () => {
    it("should format ISO date to readable string", () => {
      const formatted = formatISODate("2026-11-15");

      expect(formatted).toBe("November 15, 2026");
    });

    it("should handle different years", () => {
      const formatted = formatISODate("2000-01-01");

      expect(formatted).toContain("2000");
      expect(formatted).toContain("January");
      expect(formatted).toContain("1");
    });

    it("should return empty string for empty input", () => {
      expect(formatISODate("")).toBe("");
    });
  });

  describe("formatIncidentDisplay", () => {
    it("should format all fields correctly", () => {
      const incident = createIncident({
        entryId: "entry-1",
        eventDate: "2026-11-15",
        observation: "Direct observations",
        interpretation: "User interpretation",
        impact: "Effect on user",
        evidenceNotes: "Supporting evidence",
      });

      const formatted = formatIncidentDisplay(incident);

      expect(formatted.eventDate).toBe("November 15, 2026");
      expect(formatted.observation).toBe("Direct observations");
      expect(formatted.interpretation).toBe("User interpretation");
      expect(formatted.impact).toBe("Effect on user");
      expect(formatted.evidenceNotes).toBe("Supporting evidence");
      expect(formatted.linkedCount).toBe(0);
    });

    it("should show placeholders for empty fields", () => {
      const incident = createIncident({
        entryId: "entry-1",
        observation: "Only observation",
        interpretation: "",
        impact: "",
        evidenceNotes: "",
      });

      const formatted = formatIncidentDisplay(incident);

      expect(formatted.interpretation).toBe("(No interpretation recorded)");
      expect(formatted.impact).toBe("(No impact recorded)");
    });

    it("should count linked incidents", () => {
      const incident1 = createIncident({
        entryId: "entry-1",
        observation: "Incident 1",
        interpretation: "",
        impact: "",
        evidenceNotes: "",
      });

      const incident2 = createIncident({
        entryId: "entry-2",
        observation: "Incident 2",
        interpretation: "",
        impact: "",
        evidenceNotes: "",
      });

      const [linked1] = linkIncidents(incident1, incident2);
      const formatted = formatIncidentDisplay(linked1);

      expect(formatted.linkedCount).toBe(1);
    });
  });

  // =========================================================================
  // Safety Checks
  // =========================================================================

  describe("checkIncidentForUnsafeLanguage", () => {
    it("should warn on coordination language", () => {
      const incident = createIncident({
        entryId: "entry-1",
        observation: "They coordinated against me",
        interpretation: "",
        impact: "",
        evidenceNotes: "",
      });

      const warnings = checkIncidentForUnsafeLanguage(incident);

      expect(warnings.length).toBeGreaterThan(0);
      expect(warnings[0]).toContain("coordination");
    });

    it("should not warn on factual language", () => {
      const incident = createIncident({
        entryId: "entry-1",
        observation: "They interrupted my presentation",
        interpretation: "",
        impact: "",
        evidenceNotes: "",
      });

      const warnings = checkIncidentForUnsafeLanguage(incident);

      expect(warnings).toHaveLength(0);
    });

    it("should check all fields", () => {
      const incident = createIncident({
        entryId: "entry-1",
        observation: "Normal observation",
        interpretation: "This was orchestrated",
        impact: "",
        evidenceNotes: "",
      });

      const warnings = checkIncidentForUnsafeLanguage(incident);

      expect(warnings.length).toBeGreaterThan(0);
    });
  });

  describe("getObservationFeedback", () => {
    it("should warn on interpretive language in observation", () => {
      const feedback = getObservationFeedback(
        "They probably ignored me on purpose"
      );

      expect(feedback).toBeTruthy();
      expect(feedback).toContain("probably");
    });

    it("should accept factual observations", () => {
      const feedback = getObservationFeedback(
        "They did not respond to my email for 3 days"
      );

      expect(feedback).toBeNull();
    });

    it("should return null for empty observation", () => {
      const feedback = getObservationFeedback("");

      expect(feedback).toBeNull();
    });
  });
});
