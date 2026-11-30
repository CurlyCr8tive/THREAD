import type { JournalEntry, IncidentRecord } from "../types/journal";

/**
 * Discriminated union type for timeline items
 * Allows type-safe handling of both entries and incidents
 */
export type TimelineItem =
  | { type: "entry"; data: JournalEntry }
  | { type: "incident"; data: IncidentRecord };

/**
 * Get the date for any timeline item
 * Uses eventDate for incidents, createdAt for entries
 * Falls back to recordedAt for incidents if eventDate is missing
 */
export function getTimelineItemDate(item: TimelineItem): string {
  if (item.type === "entry") {
    return item.data.createdAt;
  }
  // For incidents, prefer eventDate, fall back to recordedAt
  return item.data.eventDate || item.data.recordedAt;
}

/**
 * Merge journal entries and incidents into a single timeline
 * Returns items sorted by date (newest first)
 */
export function getTimeline(
  entries: JournalEntry[],
  incidents: IncidentRecord[]
): TimelineItem[] {
  const items: TimelineItem[] = [
    ...entries.map((e) => ({ type: "entry" as const, data: e })),
    ...incidents.map((i) => ({ type: "incident" as const, data: i })),
  ];

  // Sort by date, newest first
  return items.sort((a, b) => {
    const dateA = getTimelineItemDate(a);
    const dateB = getTimelineItemDate(b);

    // Both should be valid ISO date strings, compare as strings directly
    // ISO format naturally sorts chronologically
    return dateB.localeCompare(dateA);
  });
}

/**
 * Get timeline in reverse order (oldest first)
 * Useful for visual displays where oldest items appear at top
 */
export function getTimelineReverse(
  entries: JournalEntry[],
  incidents: IncidentRecord[]
): TimelineItem[] {
  return getTimeline(entries, incidents).reverse();
}

/**
 * Filter timeline items by date range (inclusive)
 * Both start and end dates are inclusive
 */
export function filterByDateRange(
  items: TimelineItem[],
  startDate: string,
  endDate: string
): TimelineItem[] {
  return items.filter((item) => {
    const itemDate = getTimelineItemDate(item);
    return itemDate >= startDate && itemDate <= endDate;
  });
}

/**
 * Get a summary of incident impact
 * Combines interpretation and impact for quick preview
 */
export function getIncidentImpactSummary(incident: IncidentRecord): string {
  const parts: string[] = [];

  if (incident.interpretation) {
    parts.push(incident.interpretation);
  }

  if (incident.impact) {
    parts.push(incident.impact);
  }

  if (parts.length === 0) {
    return "No impact recorded";
  }

  return parts.join(" • ");
}

/**
 * Get a preview of a timeline item (truncated text)
 * Used for timeline displays where space is limited
 */
export function getTimelineItemPreview(item: TimelineItem, maxLength: number = 80): string {
  let text: string;

  if (item.type === "entry") {
    text = item.data.text;
  } else {
    text = item.data.observation;
  }

  if (text.length <= maxLength) {
    return text;
  }

  return text.substring(0, maxLength).trim() + "...";
}

/**
 * Count incidents in a list by concern type
 * Useful for filtering/categorization
 */
export function countIncidentsByType(
  items: TimelineItem[]
): { entries: number; incidents: number } {
  return items.reduce(
    (acc, item) => {
      if (item.type === "entry") {
        acc.entries += 1;
      } else {
        acc.incidents += 1;
      }
      return acc;
    },
    { entries: 0, incidents: 0 }
  );
}

/**
 * Get incidents related to a specific entry
 */
export function getEntryIncidents(
  entryId: string,
  incidents: IncidentRecord[]
): IncidentRecord[] {
  return incidents.filter((inc) => inc.entryId === entryId);
}

/**
 * Get incidents within a time period
 */
export function getIncidentsInPeriod(
  incidents: IncidentRecord[],
  startDate: string,
  endDate: string
): IncidentRecord[] {
  return incidents.filter((inc) => {
    const incDate = inc.eventDate || inc.recordedAt;
    return incDate >= startDate && incDate <= endDate;
  });
}

/**
 * Calculate time span between first and last item
 * Returns object with start, end, and daysDiff
 */
export function getTimelineTimeSpan(
  items: TimelineItem[]
): { start: string; end: string; daysDiff: number } {
  if (items.length === 0) {
    return { start: "", end: "", daysDiff: 0 };
  }

  // Items are sorted newest first, so last item is oldest
  const newestItem = items[0];
  const oldestItem = items[items.length - 1];

  const startDate = getTimelineItemDate(oldestItem);
  const endDate = getTimelineItemDate(newestItem);

  // Calculate days difference
  const start = new Date(startDate);
  const end = new Date(endDate);
  const daysDiff = Math.floor((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));

  return { start: startDate, end: endDate, daysDiff };
}

/**
 * Group timeline items by day
 * Returns object with dates as keys and arrays of items as values
 */
export function groupByDay(items: TimelineItem[]): Record<string, TimelineItem[]> {
  return items.reduce(
    (acc, item) => {
      const date = getTimelineItemDate(item);
      // Extract just the date part (YYYY-MM-DD)
      const dateKey = date.substring(0, 10);

      if (!acc[dateKey]) {
        acc[dateKey] = [];
      }

      acc[dateKey].push(item);
      return acc;
    },
    {} as Record<string, TimelineItem[]>
  );
}
