import { useMemo } from 'react';
import { X, AlertCircle, Link as LinkIcon } from 'lucide-react';
import type { JournalEntry, IncidentRecord } from '../types/journal';
import IncidentDisplay from '../features/incidentRecorder/IncidentDisplay';

interface EntryDetailModalProps {
  entry: JournalEntry | null;
  incidents: IncidentRecord[];
  onClose: () => void;
  onViewIncident?: (incident: IncidentRecord) => void;
  onLinkIncident?: (entryId: string, incidentId: string) => void;
}

export default function EntryDetailModal({
  entry,
  incidents,
  onClose,
  onViewIncident,
  onLinkIncident,
}: EntryDetailModalProps) {
  // Filter incidents for this entry
  const linkedIncidents = useMemo(() => {
    if (!entry) return [];
    return incidents.filter((inc) => inc.entryId === entry.id);
  }, [entry, incidents]);

  if (!entry) return null;

  const formatDate = (dateStr: string): string => {
    const d = new Date(dateStr);
    return d.toLocaleDateString('en-US', {
      weekday: 'short',
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-2xl max-w-2xl w-full max-h-screen overflow-y-auto">
        {/* Header */}
        <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold text-gray-900">Entry Details</h2>
            <p className="text-sm text-gray-600 mt-1">{formatDate(entry.createdAt)}</p>
          </div>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-gray-700 transition-colors"
            aria-label="Close modal"
          >
            <X size={24} />
          </button>
        </div>

        {/* Entry Content */}
        <div className="px-6 py-4 border-b border-gray-200">
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-4">
            <div className="flex items-start gap-3">
              <AlertCircle className="text-blue-600 mt-0.5 flex-shrink-0" size={20} />
              <div>
                <p className="text-sm font-medium text-blue-900">Entry Content</p>
                <p className="text-sm text-blue-800 mt-1 whitespace-pre-wrap break-words">
                  {entry.text}
                </p>
              </div>
            </div>
          </div>

          {entry.relationshipTag && (
            <div className="mb-4">
              <p className="text-xs font-semibold text-gray-700 uppercase tracking-wide mb-2">
                Relationship Tag
              </p>
              <div className="inline-block bg-indigo-100 text-indigo-800 px-3 py-1 rounded-full text-sm font-medium">
                {entry.relationshipTag}
              </div>
            </div>
          )}

          {entry.manualTags && entry.manualTags.length > 0 && (
            <div className="mb-4">
              <p className="text-xs font-semibold text-gray-700 uppercase tracking-wide mb-2">
                Tags
              </p>
              <div className="flex flex-wrap gap-2">
                {entry.manualTags.map((tagId) => (
                  <span
                    key={tagId}
                    className="bg-gray-200 text-gray-800 px-3 py-1 rounded-full text-sm"
                  >
                    Tag {tagId}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Linked Incidents */}
        <div className="px-6 py-4">
          <div className="mb-4">
            <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2 mb-4">
              <LinkIcon size={20} className="text-purple-600" />
              Documented Incidents ({linkedIncidents.length})
            </h3>

            {linkedIncidents.length === 0 ? (
              <div className="bg-gray-50 border border-gray-200 rounded-lg p-4 text-center text-gray-600">
                <p className="text-sm">
                  No incidents linked to this entry yet.
                </p>
                {onLinkIncident && (
                  <p className="text-xs text-gray-500 mt-2">
                    Use the Patterns page to link incidents to this entry.
                  </p>
                )}
              </div>
            ) : (
              <div className="space-y-4">
                {linkedIncidents.map((incident) => (
                  <div key={incident.id} className="border border-gray-200 rounded-lg p-4">
                    <IncidentDisplay
                      incident={incident}
                      onViewLinked={
                        onViewIncident
                          ? () => onViewIncident(incident)
                          : undefined
                      }
                    />
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="sticky bottom-0 bg-gray-50 border-t border-gray-200 px-6 py-4 flex justify-end gap-3">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-gray-200 text-gray-800 font-medium rounded-lg hover:bg-gray-300 transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
