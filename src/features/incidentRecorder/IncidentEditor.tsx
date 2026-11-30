import { useState, useCallback } from "react";
import { ChevronDown, AlertCircle } from "lucide-react";
import type { IncidentRecord } from "../../types/journal";
import {
  validateIncidentInput,
  getObservationFeedback,
  checkIncidentForUnsafeLanguage,
  type CreateIncidentInput,
} from "./model";

interface IncidentEditorProps {
  /** Called when user saves the incident form (before validation) */
  onSave: (data: CreateIncidentInput) => void;
  /** Entry ID to link this incident to */
  entryId: string;
  /** Initial values (for editing existing incidents) */
  initialValues?: Omit<IncidentRecord, "id" | "recordedAt" | "entryId" | "relatedIncidentIds">;
  /** Whether editor is in read-only mode */
  readOnly?: boolean;
}

/**
 * IncidentEditor component
 * Provides form for structured incident recording with 5 main fields:
 * - eventDate (optional): when it happened
 * - observation: direct, factual observations
 * - interpretation: user's understanding
 * - impact: effect on user
 * - evidenceNotes: references to documents/evidence
 *
 * Safety features:
 * - Warns if observation contains interpretive language
 * - Warns if incident contains coordination language
 * - Keeps observation/interpretation/impact separate
 */
export default function IncidentEditor({
  onSave,
  entryId,
  initialValues,
  readOnly = false,
}: IncidentEditorProps) {
  // Form state
  const [eventDate, setEventDate] = useState(initialValues?.eventDate || "");
  const [observation, setObservation] = useState(initialValues?.observation || "");
  const [interpretation, setInterpretation] = useState(
    initialValues?.interpretation || ""
  );
  const [impact, setImpact] = useState(initialValues?.impact || "");
  const [evidenceNotes, setEvidenceNotes] = useState(
    initialValues?.evidenceNotes || ""
  );

  // UI state
  const [isExpanded, setIsExpanded] = useState(false);
  const [validationErrors, setValidationErrors] = useState<
    Array<{ field: string; message: string }>
  >([]);
  const [safetyWarnings, setSafetyWarnings] = useState<string[]>([]);
  const [observationFeedback, setObservationFeedback] = useState<string | null>(
    null
  );

  // Validate on change
  const updateAndValidate = useCallback(() => {
    const input: CreateIncidentInput = {
      entryId,
      eventDate,
      observation,
      interpretation,
      impact,
      evidenceNotes,
    };

    // Validate structure
    const errors = validateIncidentInput(input);
    setValidationErrors(errors);

    // Check observation language
    const obsFeedback = getObservationFeedback(observation);
    setObservationFeedback(obsFeedback);

    // Check for safety concerns
    // Create a temporary incident object for safety checking
    const tempIncident: IncidentRecord = {
      id: "temp",
      entryId,
      eventDate,
      recordedAt: new Date().toISOString(),
      observation,
      interpretation,
      impact,
      evidenceNotes,
      relatedIncidentIds: [],
    };
    const warnings = checkIncidentForUnsafeLanguage(tempIncident);
    setSafetyWarnings(warnings);
  }, [entryId, eventDate, observation, interpretation, impact, evidenceNotes]);

  // Update feedback when form changes
  const handleEventDateChange = (value: string) => {
    setEventDate(value);
    updateAndValidate();
  };

  const handleObservationChange = (value: string) => {
    setObservation(value);
    updateAndValidate();
  };

  const handleInterpretationChange = (value: string) => {
    setInterpretation(value);
    updateAndValidate();
  };

  const handleImpactChange = (value: string) => {
    setImpact(value);
    updateAndValidate();
  };

  const handleEvidenceNotesChange = (value: string) => {
    setEvidenceNotes(value);
    updateAndValidate();
  };

  const handleSave = () => {
    const input: CreateIncidentInput = {
      entryId,
      eventDate,
      observation,
      interpretation,
      impact,
      evidenceNotes,
    };

    const errors = validateIncidentInput(input);
    if (errors.length > 0) {
      setValidationErrors(errors);
      return;
    }

    onSave(input);
  };

  const isValid = validationErrors.length === 0;

  return (
    <div className="w-full">
      {/* Collapsible header */}
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        disabled={readOnly}
        className="w-full flex items-center gap-2 px-4 py-3 bg-plum-100 hover:bg-plum-150 disabled:opacity-60 disabled:cursor-not-allowed transition-colors"
      >
        <ChevronDown
          size={20}
          className={`transition-transform ${isExpanded ? "rotate-180" : ""}`}
        />
        <span className="font-semibold text-charcoal-soft">
          {readOnly ? "Incident Details" : "Record Structured Incident"}
        </span>
      </button>

      {/* Expanded form */}
      {isExpanded && (
        <div className="p-4 bg-off-white border-b-2 border-plum-200 space-y-6">
          {/* Safety warnings */}
          {safetyWarnings.length > 0 && (
            <div className="p-3 bg-amber-50 border-l-4 border-amber-400 rounded">
              <div className="flex gap-2">
                <AlertCircle size={18} className="text-amber-600 flex-shrink-0 mt-0.5" />
                <div className="text-sm text-amber-800 space-y-1">
                  {safetyWarnings.map((warning, idx) => (
                    <div key={idx}>{warning}</div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Validation errors */}
          {validationErrors.length > 0 && (
            <div className="p-3 bg-red-50 border-l-4 border-red-400 rounded">
              <div className="flex gap-2">
                <AlertCircle size={18} className="text-red-600 flex-shrink-0 mt-0.5" />
                <div className="text-sm text-red-800 space-y-1">
                  {validationErrors.map((error, idx) => (
                    <div key={idx}>{error.message}</div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Event date field */}
          <div>
            <label className="block text-sm font-semibold text-charcoal-soft mb-2">
              🗓️ When did this happen?
            </label>
            <div className="flex gap-2 items-center">
              <input
                type="date"
                value={eventDate}
                onChange={(e) => handleEventDateChange(e.target.value)}
                disabled={readOnly}
                className="flex-1 px-3 py-2 border border-plum-200 rounded focus:outline-none focus:ring-2 focus:ring-plum-400 disabled:opacity-60 disabled:cursor-not-allowed"
              />
              <span className="text-xs text-charcoal-soft italic">
                Optional
              </span>
            </div>
            <p className="text-xs text-charcoal-soft mt-1">
              Leave blank if you're not sure of the exact date
            </p>
          </div>

          {/* Observation field */}
          <div>
            <label className="block text-sm font-semibold text-charcoal-soft mb-2">
              👁️ What did you observe?
            </label>
            <p className="text-xs text-charcoal-soft mb-2">
              Direct, factual observations without interpretation
            </p>
            <textarea
              value={observation}
              onChange={(e) => handleObservationChange(e.target.value)}
              disabled={readOnly}
              placeholder="What you saw, heard, or directly experienced..."
              className="w-full px-3 py-2 border border-plum-200 rounded focus:outline-none focus:ring-2 focus:ring-plum-400 disabled:opacity-60 disabled:cursor-not-allowed resize-none"
              rows={3}
            />
            {observationFeedback && (
              <div className="mt-2 p-2 bg-blue-50 border-l-2 border-blue-400 text-xs text-blue-800">
                💡 {observationFeedback}
              </div>
            )}
          </div>

          {/* Interpretation field */}
          <div>
            <label className="block text-sm font-semibold text-charcoal-soft mb-2">
              💭 Your interpretation
            </label>
            <p className="text-xs text-charcoal-soft mb-2">
              Your understanding of what was happening and why
            </p>
            <textarea
              value={interpretation}
              onChange={(e) => handleInterpretationChange(e.target.value)}
              disabled={readOnly}
              placeholder="What do you think was happening? What was their intent?"
              className="w-full px-3 py-2 border border-plum-200 rounded focus:outline-none focus:ring-2 focus:ring-plum-400 disabled:opacity-60 disabled:cursor-not-allowed resize-none"
              rows={3}
            />
          </div>

          {/* Impact field */}
          <div>
            <label className="block text-sm font-semibold text-charcoal-soft mb-2">
              📉 Impact on you
            </label>
            <p className="text-xs text-charcoal-soft mb-2">
              How it affected you emotionally, professionally, or personally
            </p>
            <textarea
              value={impact}
              onChange={(e) => handleImpactChange(e.target.value)}
              disabled={readOnly}
              placeholder="How did this affect you? What was the impact?"
              className="w-full px-3 py-2 border border-plum-200 rounded focus:outline-none focus:ring-2 focus:ring-plum-400 disabled:opacity-60 disabled:cursor-not-allowed resize-none"
              rows={3}
            />
          </div>

          {/* Evidence notes field */}
          <div>
            <label className="block text-sm font-semibold text-charcoal-soft mb-2">
              📎 Evidence notes
            </label>
            <p className="text-xs text-charcoal-soft mb-2">
              References to saved messages, documents, witnesses, recordings, etc.
            </p>
            <textarea
              value={evidenceNotes}
              onChange={(e) => handleEvidenceNotesChange(e.target.value)}
              disabled={readOnly}
              placeholder="Where can you find proof? Messages, emails, documents, witnesses..."
              className="w-full px-3 py-2 border border-plum-200 rounded focus:outline-none focus:ring-2 focus:ring-plum-400 disabled:opacity-60 disabled:cursor-not-allowed resize-none"
              rows={3}
            />
          </div>

          {/* Save button */}
          {!readOnly && (
            <div className="flex justify-end gap-3 pt-4 border-t border-plum-200">
              <button
                onClick={() => setIsExpanded(false)}
                className="px-4 py-2 text-charcoal-soft hover:bg-off-white rounded transition-colors"
              >
                Close
              </button>
              <button
                onClick={handleSave}
                disabled={!isValid}
                className="px-4 py-2 bg-plum-600 text-white rounded hover:bg-plum-700 disabled:opacity-60 disabled:cursor-not-allowed transition-colors font-semibold"
              >
                Save Incident
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
