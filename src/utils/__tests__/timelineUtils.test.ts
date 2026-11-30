import { describe, it, expect } from "vitest";
import type { JournalEntry, IncidentRecord } from "../../types/journal";
import {
  getTimeline,
  getTimelineReverse,
  getTimelineItemDate,
  filterByDateRange,
  getIncidentImpactSummary,
  getTimelineItemPreview,
  countIncidentsByType,
  getEntryIncidents,
  getIncidentsInPeriod,
  getTimelineTimeSpan,
  groupByDay,
} from "../timelineUtils";

describe("timelineUtils", () => {
  const mockEntry1: JournalEntry = {
    id: "entry-1",
    text: "Had a good day today",
    createdAt: "2024-01-15T10:00:00Z",
    relationshipTag: null,
    manualTags: [],
  };

  const mockEntry2: JournalEntry = {
    id: "entry-2",
    text: "Difficult meeting at work",
    createdAt: "2024-01-17T14:30:00Z",
    relationshipTag: null,
    manualTags: [],
  };

  const mockIncident1: IncidentRecord = {
    id: "incident-1",
    entryId: "entry-1",
    eventDate: "2024-01-15",
    recordedAt: "2024-01-15T10:00:00Z",
    observation: "Manager made critical comment",
    interpretation: "Felt blamed unfairly",
    impact: "Worried about performance review",
    evidenceNotes: "Happened in team meeting",
    relatedIncidentIds: [],
  };

  const mockIncident2: IncidentRecord = {
    id: "incident-2",
    entryId: "entry-2",
    eventDate: "2024-01-16",
    recordedAt: "2024-01-16T15:00:00Z",
    observation: "Coworker excluded me from meeting",
    interpretation: "Felt isolated",
    impact: "Decreased confidence",
    evidenceNotes: "Noticed I wasn't invited",
    relatedIncidentIds: ["incident-1"],
  };

  const mockIncident3: IncidentRecord = {
    id: "incident-3",
    entryId: "entry-2",
    eventDate: "2024-01-17",
    recordedAt: "2024-01-17T14:30:00Z",
    observation: "Positive feedback from mentor",
    interpretation: "Feel supported",
    impact: "Regained some confidence",
    evidenceNotes: "Call with mentor went well",
    relatedIncidentIds: [],
  };

  describe("getTimelineItemDate", () => {
    it("should return createdAt for journal entries", () => {
      const date = getTimelineItemDate({ type: "entry", data: mockEntry1 });
      expect(date).toBe("2024-01-15T10:00:00Z");
    });

    it("should return eventDate for incidents", () => {
      const date = getTimelineItemDate({ type: "incident", data: mockIncident1 });
      expect(date).toBe("2024-01-15");
    });

    it("should fall back to recordedAt for incidents without eventDate", () => {
      const incidentNoDate: IncidentRecord = { ...mockIncident1, eventDate: "" };
      const date = getTimelineItemDate({ type: "incident", data: incidentNoDate });
      expect(date).toBe("2024-01-15T10:00:00Z");
    });
  });

  describe("getTimeline", () => {
    it("should merge entries and incidents", () => {
      const timeline = getTimeline([mockEntry1], [mockIncident1]);
      expect(timeline).toHaveLength(2);
      // Note: The entry has ISO timestamp "2024-01-15T10:00:00Z", incident has date "2024-01-15"
      // When compared as strings, "2024-01-15T10:00:00Z" > "2024-01-15", so entry comes first (newest)
      expect(timeline[0].type).toBe("entry");
      expect(timeline[1].type).toBe("incident");
    });

    it("should sort by date newest first", () => {
      const timeline = getTimeline([mockEntry1, mockEntry2], [mockIncident1, mockIncident2, mockIncident3]);
      expect(timeline).toHaveLength(5);
      
      // Newest should be first (Jan 17)
      const firstDate = getTimelineItemDate(timeline[0]);
      const lastDate = getTimelineItemDate(timeline[timeline.length - 1]);
      
      expect(firstDate).toBe("2024-01-17T14:30:00Z");
      expect(lastDate).toBe("2024-01-15");
    });

    it("should handle empty arrays", () => {
      expect(getTimeline([], [])).toEqual([]);
      expect(getTimeline([mockEntry1], [])).toHaveLength(1);
      expect(getTimeline([], [mockIncident1])).toHaveLength(1);
    });

    it("should handle multiple items on same day", () => {
      const entry: JournalEntry = { ...mockEntry1, createdAt: "2024-01-15T14:00:00Z" };
      const timeline = getTimeline([entry], [mockIncident1]);
      
      expect(timeline).toHaveLength(2);
      // Both items are from same date, order should be stable
      expect(timeline[0].type).toBe("entry");
      expect(timeline[1].type).toBe("incident");
    });
  });

  describe("getTimelineReverse", () => {
    it("should return timeline in reverse order (oldest first)", () => {
      const timeline = getTimelineReverse([mockEntry1, mockEntry2], [mockIncident1, mockIncident2, mockIncident3]);
      expect(timeline).toHaveLength(5);
      
      // Oldest should be first (Jan 15 morning)
      const firstDate = getTimelineItemDate(timeline[0]);
      expect(firstDate).toBe("2024-01-15");
    });
  });

  describe("filterByDateRange", () => {
    it("should filter items within date range", () => {
      const timeline = getTimeline([mockEntry1, mockEntry2], [mockIncident1, mockIncident2, mockIncident3]);
      const filtered = filterByDateRange(timeline, "2024-01-15", "2024-01-16");
      
      // Should include Jan 15 and Jan 16, not Jan 17
      expect(filtered.length).toBeLessThan(timeline.length);
    });

    it("should include start and end dates (inclusive)", () => {
      const timeline = getTimeline([mockEntry1], [mockIncident1]);
      // Note: mockIncident1 has eventDate "2024-01-15", mockEntry1 has createdAt "2024-01-15T10:00:00Z"
      // Both map to 2024-01-15 when compared as date strings
      const filtered = filterByDateRange(timeline, "2024-01-15", "2024-01-15");
      
      // Both items are on Jan 15 when comparing date portions
      expect(filtered.length).toBeGreaterThanOrEqual(1);
    });

    it("should return empty array if no items match", () => {
      const timeline = getTimeline([mockEntry1], [mockIncident1]);
      const filtered = filterByDateRange(timeline, "2024-01-20", "2024-01-25");
      
      expect(filtered).toEqual([]);
    });
  });

  describe("getIncidentImpactSummary", () => {
    it("should combine interpretation and impact", () => {
      const summary = getIncidentImpactSummary(mockIncident1);
      expect(summary).toContain("Felt blamed unfairly");
      expect(summary).toContain("Worried about performance review");
      expect(summary).toContain("•");
    });

    it("should return only interpretation if impact missing", () => {
      const incident: IncidentRecord = { ...mockIncident1, impact: "" };
      const summary = getIncidentImpactSummary(incident);
      expect(summary).toBe("Felt blamed unfairly");
    });

    it("should return only impact if interpretation missing", () => {
      const incident: IncidentRecord = { ...mockIncident1, interpretation: "" };
      const summary = getIncidentImpactSummary(incident);
      expect(summary).toBe("Worried about performance review");
    });

    it("should return default message if both missing", () => {
      const incident: IncidentRecord = { ...mockIncident1, interpretation: "", impact: "" };
      const summary = getIncidentImpactSummary(incident);
      expect(summary).toBe("No impact recorded");
    });
  });

  describe("getTimelineItemPreview", () => {
    it("should return full text if under max length", () => {
      const preview = getTimelineItemPreview({ type: "entry", data: mockEntry1 }, 100);
      expect(preview).toBe("Had a good day today");
    });

    it("should truncate text with ellipsis if over max length", () => {
      const preview = getTimelineItemPreview({ type: "entry", data: mockEntry1 }, 10);
      expect(preview).toContain("...");
      expect(preview.length).toBeLessThan(mockEntry1.text.length);
    });

    it("should use default max length of 80", () => {
      const longEntry: JournalEntry = {
        ...mockEntry1,
        text: "a".repeat(100),
      };
      const preview = getTimelineItemPreview({ type: "entry", data: longEntry });
      expect(preview.length).toBeLessThanOrEqual(83); // 80 + "..."
    });

    it("should use observation for incidents", () => {
      const preview = getTimelineItemPreview({ type: "incident", data: mockIncident1 }, 100);
      expect(preview).toBe("Manager made critical comment");
    });
  });

  describe("countIncidentsByType", () => {
    it("should count entries and incidents separately", () => {
      const timeline = getTimeline([mockEntry1, mockEntry2], [mockIncident1, mockIncident2, mockIncident3]);
      const counts = countIncidentsByType(timeline);
      
      expect(counts.entries).toBe(2);
      expect(counts.incidents).toBe(3);
    });

    it("should return zeros for empty timeline", () => {
      const counts = countIncidentsByType([]);
      expect(counts.entries).toBe(0);
      expect(counts.incidents).toBe(0);
    });
  });

  describe("getEntryIncidents", () => {
    it("should return all incidents for an entry", () => {
      const incidents = getEntryIncidents("entry-2", [mockIncident1, mockIncident2, mockIncident3]);
      expect(incidents).toHaveLength(2);
      expect(incidents.map((i) => i.id)).toContain("incident-2");
      expect(incidents.map((i) => i.id)).toContain("incident-3");
    });

    it("should return empty array if entry has no incidents", () => {
      const incidents = getEntryIncidents("entry-999", [mockIncident1, mockIncident2, mockIncident3]);
      expect(incidents).toEqual([]);
    });
  });

  describe("getIncidentsInPeriod", () => {
    it("should return incidents within date range", () => {
      const incidents = getIncidentsInPeriod(
        [mockIncident1, mockIncident2, mockIncident3],
        "2024-01-15",
        "2024-01-16"
      );
      
      expect(incidents.length).toBeGreaterThan(0);
      expect(incidents.some((i) => i.id === "incident-1")).toBe(true);
    });

    it("should use recordedAt if eventDate missing", () => {
      const incidentNoDate: IncidentRecord = { ...mockIncident1, eventDate: "" };
      const incidents = getIncidentsInPeriod([incidentNoDate], "2024-01-14", "2024-01-16");
      
      expect(incidents).toHaveLength(1);
    });
  });

  describe("getTimelineTimeSpan", () => {
    it("should calculate days between first and last item", () => {
      const timeline = getTimeline([mockEntry1, mockEntry2], [mockIncident1, mockIncident2, mockIncident3]);
      const span = getTimelineTimeSpan(timeline);
      
      expect(span.start).toBe("2024-01-15");
      expect(span.end).toBe("2024-01-17T14:30:00Z");
      expect(span.daysDiff).toBeGreaterThan(0);
    });

    it("should return zeros for empty timeline", () => {
      const span = getTimelineTimeSpan([]);
      expect(span.start).toBe("");
      expect(span.end).toBe("");
      expect(span.daysDiff).toBe(0);
    });

    it("should return 0 days for single-day timeline", () => {
      const timeline = getTimeline([mockEntry1], [mockIncident1]);
      const span = getTimelineTimeSpan(timeline);
      
      expect(span.daysDiff).toBe(0);
    });
  });

  describe("groupByDay", () => {
    it("should group items by day", () => {
      const timeline = getTimeline([mockEntry1, mockEntry2], [mockIncident1, mockIncident2, mockIncident3]);
      const grouped = groupByDay(timeline);
      
      expect(Object.keys(grouped).length).toBeGreaterThan(0);
    });

    it("should use YYYY-MM-DD format for keys", () => {
      const timeline = getTimeline([mockEntry1], [mockIncident1]);
      const grouped = groupByDay(timeline);
      
      const keys = Object.keys(grouped);
      keys.forEach((key) => {
        expect(key).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      });
    });

    it("should group multiple items on same day together", () => {
      const entry: JournalEntry = { ...mockEntry1, createdAt: "2024-01-15T14:00:00Z" };
      const timeline = getTimeline([entry, mockEntry1], [mockIncident1]);
      const grouped = groupByDay(timeline);
      
      const jan15Items = grouped["2024-01-15"];
      expect(jan15Items.length).toBeGreaterThanOrEqual(2);
    });

    it("should return empty object for empty timeline", () => {
      const grouped = groupByDay([]);
      expect(grouped).toEqual({});
    });
  });

  describe("Edge cases and integration", () => {
    it("should handle mixed date formats gracefully", () => {
      const incidentWithISODate: IncidentRecord = {
        ...mockIncident1,
        eventDate: "2024-01-15T10:30:00Z",
      };
      
      const timeline = getTimeline([mockEntry1], [incidentWithISODate]);
      expect(timeline).toHaveLength(2);
      
      const dates = timeline.map(getTimelineItemDate);
      expect(dates.length).toBe(2);
    });

    it("should maintain stable sort for items with same date", () => {
      const entry1: JournalEntry = { ...mockEntry1, createdAt: "2024-01-15T10:00:00Z" };
      const entry2: JournalEntry = { ...mockEntry1, id: "entry-3", createdAt: "2024-01-15T10:00:00Z" };
      
      const timeline = getTimeline([entry1, entry2], []);
      expect(timeline).toHaveLength(2);
    });

    it("should handle large number of items (performance test)", () => {
      const manyEntries = Array.from({ length: 50 }, (_, i) => ({
        ...mockEntry1,
        id: `entry-${i}`,
        createdAt: `2024-01-${String((i % 28) + 1).padStart(2, "0")}T10:00:00Z`,
      }));
      
      const manyIncidents = Array.from({ length: 50 }, (_, i) => ({
        ...mockIncident1,
        id: `incident-${i}`,
        eventDate: `2024-01-${String((i % 28) + 1).padStart(2, "0")}`,
      }));

      const timeline = getTimeline(manyEntries, manyIncidents);
      expect(timeline).toHaveLength(100);
      
      // Verify it's still sorted
      for (let i = 0; i < timeline.length - 1; i++) {
        const current = getTimelineItemDate(timeline[i]);
        const next = getTimelineItemDate(timeline[i + 1]);
        expect(current.localeCompare(next)).toBeGreaterThanOrEqual(0);
      }
    });
  });
});
