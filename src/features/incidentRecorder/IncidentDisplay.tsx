import { useState } from "react";
import { ChevronDown, AlertCircle, Check, AlertTriangle } from "lucide-react";
import type { IncidentRecord } from "../../types/journal";
import { formatIncidentDisplay } from "./model";
import {
  detectSafetyConcerns,
  getSafetyScore,
  getSafetyLevelDescription,
  getSafetyScoreColor,
  getRecommendationsForIncident,
} from "./SafetyRecommendationDetector";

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
  
  // Compute safety metrics
  const safetyScore = getSafetyScore(incident);
  const safetyLevel = getSafetyLevelDescription(safetyScore);
  const scoreColor = getSafetyScoreColor(safetyScore);
  const detectedConcerns = detectSafetyConcerns(incident);
  const recommendations = getRecommendationsForIncident(incident).slice(0, 3);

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
            {safetyScore > 0 && (
              <span
                className={`text-xs font-semibold px-2 py-1 rounded ${scoreColor}`}
              >
                Safety: {safetyScore}/100
              </span>
            )}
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

          {/* Safety Assessment */}
          {safetyScore > 0 && (
            <div className="pt-4 border-t border-plum-200">
              <div className="flex items-center gap-2 mb-3">
                <AlertTriangle size={20} className="text-orange-600 flex-shrink-0" />
                <h4 className="font-semibold text-charcoal-soft">Safety Assessment</h4>
              </div>

              {/* Safety score and level */}
              <div
                className={`p-3 rounded mb-3 ${
                  safetyScore >= 70
                    ? "bg-red-50 border-l-2 border-red-400"
                    : safetyScore >= 40
                      ? "bg-yellow-50 border-l-2 border-yellow-400"
                      : "bg-green-50 border-l-2 border-green-400"
                }`}
              >
                <p className={`text-sm font-semibold mb-1 ${scoreColor}`}>
                  Safety Score: {safetyScore}/100
                </p>
                <p className="text-sm text-charcoal-soft">{safetyLevel}</p>
              </div>

              {/* Detected concerns */}
              {detectedConcerns.length > 0 && (
                <div className="mb-3">
                  <p className="text-xs font-semibold text-charcoal-soft mb-2">
                    Detected Concerns:
                  </p>
                  <div className="space-y-1">
                    {detectedConcerns.map((concern) => (
                      <div
                        key={concern.type}
                        className="flex items-center justify-between text-sm bg-off-white px-3 py-2 rounded border border-plum-100"
                      >
                        <span className="text-charcoal-soft capitalize">
                          {concern.type.replace(/_/g, " ")}
                        </span>
                        <span
                          className={`text-xs font-semibold px-2 py-1 rounded ${
                            concern.severity === "high"
                              ? "bg-red-100 text-red-700"
                              : concern.severity === "medium"
                                ? "bg-yellow-100 text-yellow-700"
                                : "bg-green-100 text-green-700"
                          }`}
                        >
                          {(concern.confidence * 100).toFixed(0)}%
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Recommendations */}
              {recommendations.length > 0 && (
                <div>
                  <p className="text-xs font-semibold text-charcoal-soft mb-2">
                    Suggested Resources:
                  </p>
                  <div className="space-y-2">
                    {recommendations.map((rec) => (
                      <div
                        key={rec.id}
                        className="p-2 bg-off-white border border-plum-100 rounded text-sm"
                      >
                        <div className="font-semibold text-plum-700">
                          {rec.url ? (
                            <a
                              href={rec.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="hover:text-plum-900 hover:underline"
                            >
                              {rec.title}
                            </a>
                          ) : (
                            rec.title
                          )}
                        </div>
                        <div className="text-xs text-charcoal-soft line-clamp-2 mt-1">
                          {rec.description}
                        </div>
                        {rec.phoneNumber && (
                          <div className="text-xs text-charcoal-soft mt-1">
                            📞 {rec.phoneNumber}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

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
