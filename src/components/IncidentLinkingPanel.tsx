import { useMemo } from 'react';
import { Link as LinkIcon, Unlink as UnlinkIcon } from 'lucide-react';
import type { JournalEntry, IncidentRecord } from '../types/journal';

interface IncidentLinkingPanelProps {
  entry: JournalEntry;
  incidents: IncidentRecord[];
  linkedIncidents: IncidentRecord[];
  onLink: (entryId: string, incidentId: string) => void;
  onUnlink: (entryId: string, incidentId: string) => void;
  isLoading?: boolean;
}

export default function IncidentLinkingPanel({
  entry,
  incidents,
  linkedIncidents,
  onLink,
  onUnlink,
  isLoading = false,
}: IncidentLinkingPanelProps) {
  // Identify which incidents are already linked
  const linkedIncidentIds = useMemo(
    () => new Set(linkedIncidents.map((inc) => inc.id)),
    [linkedIncidents]
  );

  // Identify which incidents can be linked (not already linked)
  const unlinkableIncidents = useMemo(
    () => incidents.filter((inc) => linkedIncidentIds.has(inc.id)),
    [incidents, linkedIncidentIds]
  );

  // Identify which incidents can be linked (not already linked)
  const linkableIncidents = useMemo(
    () => incidents.filter((inc) => !linkedIncidentIds.has(inc.id)),
    [incidents, linkedIncidentIds]
  );

  const handleLink = (incidentId: string) => {
    onLink(entry.id, incidentId);
  };

  const handleUnlink = (incidentId: string) => {
    onUnlink(entry.id, incidentId);
  };

  const formatIncidentSummary = (incident: IncidentRecord): string => {
    const observation = incident.observation.substring(0, 50);
    const suffix = incident.observation.length > 50 ? '...' : '';
    return `${observation}${suffix}`;
  };

  return (
    <div className="bg-white rounded-lg border border-gray-200 p-4">
      <div className="mb-4">
        <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
          <LinkIcon size={20} className="text-purple-600" />
          Link Incidents to Entry
        </h3>
        <p className="text-sm text-gray-600 mt-1">
          Link documented incidents to this journal entry
        </p>
      </div>

      {isLoading && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 text-center">
          <p className="text-sm text-blue-900">Loading...</p>
        </div>
      )}

      {!isLoading && incidents.length === 0 && (
        <div className="bg-gray-50 border border-gray-200 rounded-lg p-4 text-center">
          <p className="text-sm text-gray-600">No incidents available to link.</p>
        </div>
      )}

      {!isLoading && incidents.length > 0 && (
        <>
          {/* Already Linked Incidents */}
          {unlinkableIncidents.length > 0 && (
            <div className="mb-6">
              <h4 className="text-sm font-semibold text-gray-700 mb-3 flex items-center gap-2">
                <span className="text-green-600">✓</span>
                Linked Incidents ({unlinkableIncidents.length})
              </h4>
              <div className="space-y-2">
                {unlinkableIncidents.map((incident) => (
                  <div
                    key={incident.id}
                    className="bg-green-50 border border-green-200 rounded-lg p-3 flex items-start justify-between gap-3"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium text-gray-900 truncate">
                        {formatIncidentSummary(incident)}
                      </p>
                      <p className="text-xs text-gray-600 mt-1">
                        {incident.eventDate || 'Date unknown'}
                      </p>
                    </div>
                    <button
                      onClick={() => handleUnlink(incident.id)}
                      disabled={isLoading}
                      className="mt-1 flex-shrink-0 text-red-600 hover:text-red-800 hover:bg-red-50 p-2 rounded transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                      aria-label={`Unlink incident: ${formatIncidentSummary(incident)}`}
                      title="Unlink this incident"
                    >
                      <UnlinkIcon size={16} />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Available Incidents to Link */}
          {linkableIncidents.length > 0 && (
            <div>
              <h4 className="text-sm font-semibold text-gray-700 mb-3">
                Available Incidents ({linkableIncidents.length})
              </h4>
              <div className="space-y-2">
                {linkableIncidents.map((incident) => (
                  <div
                    key={incident.id}
                    className="bg-gray-50 border border-gray-200 rounded-lg p-3 flex items-start justify-between gap-3 hover:bg-gray-100 transition-colors"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium text-gray-900 truncate">
                        {formatIncidentSummary(incident)}
                      </p>
                      <p className="text-xs text-gray-600 mt-1">
                        {incident.eventDate || 'Date unknown'}
                      </p>
                    </div>
                    <button
                      onClick={() => handleLink(incident.id)}
                      disabled={isLoading}
                      className="mt-1 flex-shrink-0 text-purple-600 hover:text-purple-800 hover:bg-purple-50 p-2 rounded transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                      aria-label={`Link incident: ${formatIncidentSummary(incident)}`}
                      title="Link this incident to the entry"
                    >
                      <LinkIcon size={16} />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* No Available Incidents */}
          {linkableIncidents.length === 0 && unlinkableIncidents.length === 0 && (
            <div className="bg-gray-50 border border-gray-200 rounded-lg p-4 text-center">
              <p className="text-sm text-gray-600">All incidents are linked to this entry.</p>
            </div>
          )}
        </>
      )}
    </div>
  );
}
