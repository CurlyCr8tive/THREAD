import { useState } from "react";
import { ChevronDown, AlertCircle, Check } from "lucide-react";
import type { IncidentRecord } from "../../types/journal";
import { formatIncidentDisplay } from "./model";

interface IncidentDisplayProps {
  incident: IncidentRecord;
  linkedIncidents?: IncidentRecord[];
  onViewLinked?: (incident: IncidentRecord) => void;
}

/**
 * IncidentDisplay component
 * Displays structured incident details in read-only mode.
 * Shows:
 * - Event date (formatted)
 * - Observation (direct facts)
 * - Interpretation (user's understanding)
 * - Impact (effect on user)
 * - Evidence notes (references)
 * - Linked incidents (if any)
 */
export default function IncidentDisplay({
  incident,
  linkedIncidents = [],
  onViewLinked,
}: IncidentDisplayProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const formatted = formatIncidentDisplay(incident);

  return (
    <div className="w-full border border-plum-200 rounded">
      {/* Header */}
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        className="w-full flex items-center gap-3 px-4 py-3 bg-plum-100 hover:bg-plum-150 transition-colors"
      >
        <ChevronDown
          size={20}
          className={`transition-transform flex-shrink-0 ${
            isExpanded ? "rotate-180" : ""
          }`}
        />
        <div className="text-left flex-1">
          <div className="font-semibold text-charcoal-soft flex items-center gap-2">
            📋 Incident Details
            {formatted.linkedCount > 0 && (
              <span className="text-xs bg-plum-200 px-2 py-1 rounded">
                {formatted.linkedCount} linked
              </span>
            )}
          </div>
          <div className="text-sm text-charcoal-soft italic">
            {formatted.eventDate}
          </div>
        </div>
      </button>

      {/* Expanded details */}
      {isExpanded && (
        <div className="p-4 bg-off-white space-y-6 border-t border-plum-200">
          {/* Observation */}
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="text-lg">👁️</span>
              <h4 className="font-semibold text-charcoal-soft">Observation</h4>
            </div>
            <p className="text-charcoal-soft whitespace-pre-wrap">
              {formatted.observation}
            </p>
            <p className="text-xs text-charcoal-soft italic mt-2">
              Direct, factual observations
            </p>
          </div>

          {/* Interpretation */}
          <div className="pt-4 border-t border-plum-200">
            <div className="flex items-center gap-2 mb-2">
              <span className="text-lg">💭</span>
              <h4 className="font-semibold text-charcoal-soft">
                Your Interpretation
              </h4>
            </div>
            <p className="text-charcoal-soft whitespace-pre-wrap">
              {formatted.interpretation}
            </p>
            <p className="text-xs text-charcoal-soft italic mt-2">
              Your understanding of what was happening
            </p>
          </div>

          {/* Impact */}
          <div className="pt-4 border-t border-plum-200">
            <div className="flex items-center gap-2 mb-2">
              <span className="text-lg">📉</span>
              <h4 className="font-semibold text-charcoal-soft">Impact on You</h4>
            </div>
            <p className="text-charcoal-soft whitespace-pre-wrap">
              {formatted.impact}
            </p>
            <p className="text-xs text-charcoal-soft italic mt-2">
              How this affected you
            </p>
          </div>

          {/* Evidence notes */}
          <div className="pt-4 border-t border-plum-200">
            <div className="flex items-center gap-2 mb-2">
              <span className="text-lg">📎</span>
              <h4 className="font-semibold text-charcoal-soft">Evidence Notes</h4>
            </div>
            <p className="text-charcoal-soft whitespace-pre-wrap">
              {formatted.evidenceNotes}
            </p>
            <p className="text-xs text-charcoal-soft italic mt-2">
              References to documents and evidence
            </p>
          </div>

          {/* Linked incidents */}
          {linkedIncidents.length > 0 && (
            <div className="pt-4 border-t border-plum-200">
              <div className="flex items-center gap-2 mb-3">
                <span className="text-lg">🔗</span>
                <h4 className="font-semibold text-charcoal-soft">
                  Related Incidents
                </h4>
                <span className="text-sm bg-plum-100 px-2 py-1 rounded">
                  {linkedIncidents.length}
                </span>
              </div>
              <div className="space-y-2">
                {linkedIncidents.map((linked) => (
                  <button
                    key={linked.id}
                    onClick={() => onViewLinked?.(linked)}
                    className="w-full text-left p-3 bg-white border border-plum-200 rounded hover:bg-plum-50 transition-colors"
                  >
                    <div className="flex items-start gap-2">
                      <Check size={16} className="text-plum-600 mt-0.5 flex-shrink-0" />
                      <div>
                        <div className="text-sm font-semibold text-charcoal-soft">
                          {linked.eventDate
                            ? new Date(linked.eventDate + "T00:00:00Z").toLocaleDateString(
                                "en-US",
                                {
                                  month: "short",
                                  day: "numeric",
                                  year: "numeric",
                                }
                              )
                            : "Date not specified"}
                        </div>
                        <div className="text-sm text-charcoal-soft line-clamp-2">
                          {linked.observation ||
                            linked.interpretation ||
                            "(No details recorded)"}
                        </div>
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Info box */}
          <div className="p-3 bg-blue-50 border-l-2 border-blue-400 rounded">
            <div className="flex gap-2">
              <AlertCircle
                size={18}
                className="text-blue-600 flex-shrink-0 mt-0.5"
              />
              <p className="text-sm text-blue-800">
                <strong>Keeping observations separate:</strong> This incident
                records direct observations, your interpretation, and impact as
                distinct fields. This helps clarify what happened (observation)
                versus what you think it means (interpretation).
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
