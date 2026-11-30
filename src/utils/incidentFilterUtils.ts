import type { IncidentRecord } from '../types/journal';

/**
 * Filter incidents by search text across observation, interpretation, and impact
 */
export function filterIncidents(
  searchText: string,
  incidents: IncidentRecord[]
): IncidentRecord[] {
  if (!searchText || searchText.trim().length === 0) {
    return incidents;
  }

  const lowerText = searchText.toLowerCase();
  return incidents.filter((incident) => {
    const observation = incident.observation.toLowerCase();
    const interpretation = incident.interpretation.toLowerCase();
    const impact = incident.impact.toLowerCase();

    return (
      observation.includes(lowerText) ||
      interpretation.includes(lowerText) ||
      impact.includes(lowerText)
    );
  });
}

/**
 * Sort incidents by the specified criteria
 */
export function sortIncidents(
  incidents: IncidentRecord[],
  sortBy: 'date' | 'relevance'
): IncidentRecord[] {
  const sorted = [...incidents];

  if (sortBy === 'date') {
    // Sort by eventDate descending (newest first)
    sorted.sort((a, b) => {
      const dateA = new Date(a.eventDate || '').getTime();
      const dateB = new Date(b.eventDate || '').getTime();
      return dateB - dateA;
    });
  } else if (sortBy === 'relevance') {
    // For now, relevance = same as date (can be enhanced later)
    sorted.sort((a, b) => {
      const dateA = new Date(a.eventDate || '').getTime();
      const dateB = new Date(b.eventDate || '').getTime();
      return dateB - dateA;
    });
  }

  return sorted;
}
