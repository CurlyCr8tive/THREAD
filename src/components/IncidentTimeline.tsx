import { useMemo } from 'react';
import { Calendar, AlertCircle } from 'lucide-react';
import type { IncidentRecord } from '../types/journal';
import { sortIncidents } from '../utils/incidentFilterUtils';

interface IncidentTimelineProps {
  incidents: IncidentRecord[];
  selectedIncident?: IncidentRecord;
  onSelectIncident?: (incident: IncidentRecord) => void;
}

export default function IncidentTimeline({
  incidents,
  selectedIncident,
  onSelectIncident,
}: IncidentTimelineProps) {
  // Sort incidents chronologically (oldest first for timeline)
  const sortedIncidents = useMemo(() => {
    const sorted = sortIncidents(incidents, 'date');
    return sorted.reverse(); // Reverse for oldest first
  }, [incidents]);

  const formatDate = (dateStr: string): string => {
    if (!dateStr) return 'Date unknown';
    const d = new Date(dateStr);
    return d.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  const getIncidentSummary = (incident: IncidentRecord): string => {
    const observation = incident.observation.substring(0, 60);
    const suffix = incident.observation.length > 60 ? '...' : '';
    return `${observation}${suffix}`;
  };

  if (incidents.length === 0) {
    return (
      <div className="bg-white rounded-lg border border-gray-200 p-8 text-center">
        <Calendar size={48} className="mx-auto text-gray-300 mb-4" />
        <h3 className="text-lg font-semibold text-gray-900 mb-2">No incidents to display</h3>
        <p className="text-gray-600">
          Incidents will appear here as they are recorded or linked to entries.
        </p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg border border-gray-200 p-6">
      <div className="mb-6">
        <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2 mb-2">
          <Calendar size={20} className="text-purple-600" />
          Incident Timeline
        </h3>
        <p className="text-sm text-gray-600">
          {sortedIncidents.length} incident{sortedIncidents.length !== 1 ? 's' : ''} in chronological order
        </p>
      </div>

      {/* Timeline */}
      <div className="relative">
        {/* Vertical line */}
        <div className="absolute left-6 top-0 bottom-0 w-1 bg-gradient-to-b from-purple-200 to-blue-200" />

        {/* Timeline items */}
        <div className="space-y-6">
          {sortedIncidents.map((incident, index) => (
            <div
              key={incident.id}
              className={`relative pl-20 cursor-pointer transition-all ${
                selectedIncident?.id === incident.id ? 'bg-purple-50 -mx-6 px-6 py-4 rounded-lg' : ''
              }`}
              onClick={() => onSelectIncident?.(incident)}
              role="button"
              tabIndex={0}
              aria-label={`Incident ${index + 1}: ${getIncidentSummary(incident)}`}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  onSelectIncident?.(incident);
                }
              }}
            >
              {/* Timeline dot */}
              <div
                className={`absolute left-1 top-1 w-12 h-12 rounded-full flex items-center justify-center transition-all ${
                  selectedIncident?.id === incident.id
                    ? 'bg-purple-600 ring-4 ring-purple-200'
                    : 'bg-gray-300 hover:bg-gray-400'
                }`}
              >
                <AlertCircle
                  size={20}
                  className={`${
                    selectedIncident?.id === incident.id ? 'text-white' : 'text-gray-600'
                  }`}
                />
              </div>

              {/* Content */}
              <div className={`${
                selectedIncident?.id === incident.id
                  ? 'bg-white border-2 border-purple-300'
                  : 'border border-gray-200'
              } rounded-lg p-4 hover:shadow-md transition-shadow`}>
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold text-gray-900 truncate">
                      {getIncidentSummary(incident)}
                    </p>
                    <p className="text-xs text-gray-600 mt-1 flex items-center gap-1">
                      <Calendar size={12} />
                      {formatDate(incident.eventDate)}
                    </p>
                  </div>
                  {incident.relatedIncidentIds && incident.relatedIncidentIds.length > 0 && (
                    <div className="flex-shrink-0 bg-blue-100 text-blue-800 px-2 py-1 rounded text-xs font-medium">
                      +{incident.relatedIncidentIds.length} linked
                    </div>
                  )}
                </div>

                {/* Preview of interpretation/impact when expanded */}
                {selectedIncident?.id === incident.id && (
                  <div className="mt-4 pt-4 border-t border-gray-200 space-y-3">
                    <div>
                      <p className="text-xs font-semibold text-gray-700 uppercase tracking-wide mb-1">
                        Interpretation
                      </p>
                      <p className="text-sm text-gray-700">{incident.interpretation}</p>
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-gray-700 uppercase tracking-wide mb-1">
                        Impact
                      </p>
                      <p className="text-sm text-gray-700">{incident.impact}</p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
