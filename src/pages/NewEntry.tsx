import { useState } from "react";
import { Mic, Check } from "lucide-react";
import Card from "../components/Card";
import ThemeTagPicker from "../components/ThemeTagPicker";
import ThreadConfirmation from "../components/ThreadConfirmation";
import SupportResourceMenu from "../components/SupportResourceMenu";
import IncidentEditor from "../features/incidentRecorder/IncidentEditor";
import { generateCandidateThread } from "../data/mockClassifier";
import type { CandidateThread, JournalEntry, IncidentRecord } from "../types/journal";
import type { CreateIncidentInput, UpdateIncidentInput } from "../features/incidentRecorder/model";

interface NewEntryProps {
  dismissedPairs: string[];
  onSaveEntry: (entry: JournalEntry) => void;
  onAddCandidate: (candidate: CandidateThread) => void;
  onUpdateCandidate: (id: string, updates: Partial<CandidateThread>) => void;
  incidents: IncidentRecord[];
  onSaveIncident: (data: CreateIncidentInput) => void;
  onUpdateIncident: (incidentId: string, updates: UpdateIncidentInput) => void;
}

const RELATIONSHIP_PRESETS = ["Myself", "Partner", "Family member", "Friend", "Coworker", "Other"];

function generateEntryId(): string {
  return `entry-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

export default function NewEntry({
  dismissedPairs,
  onSaveEntry,
  onAddCandidate,
  onUpdateCandidate,
  incidents: _incidents,
  onSaveIncident,
  onUpdateIncident: _onUpdateIncident,
}: NewEntryProps) {
  const [text, setText] = useState("");
  const [relationshipPreset, setRelationshipPreset] = useState<string | null>(null);
  const [customRelationship, setCustomRelationship] = useState("");
  const [manualTags, setManualTags] = useState<number[]>([]);

  const [savedEntry, setSavedEntry] = useState<JournalEntry | null>(null);
  const [activeCandidate, setActiveCandidate] = useState<CandidateThread | null>(null);
  const [noCandidateGenerated, setNoCandidateGenerated] = useState(false);

  const resetForm = () => {
    setText("");
    setRelationshipPreset(null);
    setCustomRelationship("");
    setManualTags([]);
  };

  const handleSave = () => {
    if (!text.trim()) return;

    const relationshipTag =
      relationshipPreset === "Other"
        ? customRelationship.trim() || null
        : relationshipPreset;

    const entry: JournalEntry = {
      id: generateEntryId(),
      text: text.trim(),
      createdAt: new Date().toISOString(),
      relationshipTag,
      manualTags,
    };
    onSaveEntry(entry);

    const generated = generateCandidateThread(entry.text);
    let candidate: CandidateThread | null = null;
    if (generated) {
      const pairKey = `${entry.id}:${generated.conceptId}`;
      if (!dismissedPairs.includes(pairKey)) {
        candidate = { ...generated, entryId: entry.id };
        onAddCandidate(candidate);
      }
    }

    setSavedEntry(entry);
    setActiveCandidate(candidate);
    setNoCandidateGenerated(!candidate);
    resetForm();
  };

  const handleConfirm = (candidate: CandidateThread) => {
    onUpdateCandidate(candidate.id, { status: "confirmed" });
    setActiveCandidate({ ...candidate, status: "confirmed" });
  };

  const handleEdit = (candidate: CandidateThread, newConceptId: number) => {
    onUpdateCandidate(candidate.id, {
      editedConceptId: newConceptId,
      status: "confirmed",
    });
    setActiveCandidate({
      ...candidate,
      editedConceptId: newConceptId,
      status: "confirmed",
    });
  };

  const handleDismiss = (candidate: CandidateThread) => {
    onUpdateCandidate(candidate.id, { status: "dismissed" });
    setActiveCandidate(null);
  };

  const writeAnother = () => {
    setSavedEntry(null);
    setActiveCandidate(null);
    setNoCandidateGenerated(false);
  };

  return (
    <div className="mx-auto max-w-3xl px-10 py-12">
      <header className="mb-8">
        <h1 className="font-serif-display text-3xl text-plum-900">New Entry</h1>
        <p className="mt-1 text-[15px] text-charcoal-soft">
          Write freely. This stays private, and nothing here is shared or
          interpreted without your say-so.
        </p>
      </header>

      <div className="flex flex-col gap-5">
        {savedEntry ? (
          <>
            <Card>
              <div className="flex items-center gap-2 text-sage-600">
                <Check className="h-4 w-4" strokeWidth={2} />
                <p className="text-sm font-medium">
                  Saved. Thank you for taking the time to reflect.
                </p>
              </div>
              <p className="mt-3 text-[15px] leading-relaxed text-charcoal-soft">
                {savedEntry.text}
              </p>
            </Card>

            {activeCandidate && (
              activeCandidate.isSensitiveFlagged ? (
                <SupportResourceMenu />
              ) : (
                <ThreadConfirmation
                  candidate={activeCandidate}
                  onConfirm={handleConfirm}
                  onEdit={handleEdit}
                  onDismiss={handleDismiss}
                />
              )
            )}

            {noCandidateGenerated && !activeCandidate && (
              <Card className="bg-cream-dark/40">
                <p className="text-sm text-charcoal-soft">
                  Nothing stood out strongly enough to suggest a concept this
                  time — that's alright too. You can always tag themes
                  yourself from the Psychology Index.
                </p>
              </Card>
            )}

            {/* Phase 3: Optional Incident Recorder */}
            <IncidentEditor
              entryId={savedEntry.id}
              onSave={(data: CreateIncidentInput) => {
                onSaveIncident(data);
              }}
            />

            <button
              type="button"
              onClick={writeAnother}
              className="self-start rounded-full bg-plum-600 px-5 py-2.5 text-sm font-medium text-cream shadow-sm transition-colors hover:bg-plum-700"
            >
              Write another entry
            </button>
          </>
        ) : (
          <>
            <Card>
              <label
                htmlFor="entry-text"
                className="text-lg font-medium text-charcoal"
              >
                What happened?
              </label>
              <div className="relative mt-4">
                <textarea
                  id="entry-text"
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  placeholder="Write about the interaction, exactly as you remember it. There's no right way to do this."
                  rows={8}
                  className="w-full resize-none rounded-2xl border border-plum-100 bg-paper p-4 pr-12 text-[15px] leading-relaxed text-charcoal placeholder:text-charcoal-soft/50 focus:border-plum-300 focus:outline-none"
                />
                <button
                  type="button"
                  disabled
                  title="Voice input coming soon"
                  className="absolute top-3.5 right-3.5 flex h-8 w-8 cursor-not-allowed items-center justify-center rounded-full bg-cream-dark text-charcoal-soft/50"
                >
                  <Mic className="h-4 w-4" strokeWidth={1.75} />
                </button>
              </div>
            </Card>

            <Card>
              <p className="text-[15px] font-medium text-charcoal">
                Who is this about?
              </p>
              <p className="mt-1 text-xs text-charcoal-soft">
                Optional — this just helps you find this entry again later.
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                {RELATIONSHIP_PRESETS.map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => setRelationshipPreset(preset)}
                    className={`rounded-full px-4 py-2 text-sm font-medium transition-colors ${
                      relationshipPreset === preset
                        ? "bg-plum-600 text-cream"
                        : "bg-cream-dark text-charcoal-soft hover:bg-plum-50"
                    }`}
                  >
                    {preset}
                  </button>
                ))}
              </div>
              {relationshipPreset === "Other" && (
                <input
                  type="text"
                  value={customRelationship}
                  onChange={(e) => setCustomRelationship(e.target.value)}
                  placeholder="Who was it?"
                  className="mt-3 w-full max-w-xs rounded-full border border-plum-100 bg-paper px-4 py-2 text-sm text-charcoal placeholder:text-charcoal-soft/50 focus:border-plum-300 focus:outline-none"
                />
              )}
            </Card>

            <Card>
              <p className="text-[15px] font-medium text-charcoal">
                Want to tag any themes yourself?
              </p>
              <p className="mt-1 text-xs text-charcoal-soft">
                Optional — entirely your call, before anything else weighs in.
              </p>
              <div className="mt-3">
                <ThemeTagPicker selectedIds={manualTags} onChange={setManualTags} />
              </div>
            </Card>

            <div className="flex items-center justify-between">
              <p className="text-sm text-charcoal-soft/70">
                Your journal is private and encrypted. You're in control.
              </p>
              <button
                type="button"
                onClick={handleSave}
                disabled={!text.trim()}
                className="rounded-full bg-plum-600 px-6 py-2.5 text-sm font-medium text-cream shadow-sm transition-colors hover:bg-plum-700 disabled:cursor-not-allowed disabled:opacity-40"
              >
                Save entry
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
