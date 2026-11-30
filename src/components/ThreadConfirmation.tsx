import { useState } from "react";
import { Check, Pencil, X, Sparkles } from "lucide-react";
import Card from "./Card";
import ThemeTagPicker from "./ThemeTagPicker";
import { getConceptById } from "../data/usePsychologyIndex";
import type { CandidateThread } from "../types/journal";

interface ThreadConfirmationProps {
  candidate: CandidateThread;
  onConfirm: (candidate: CandidateThread) => void;
  onEdit: (candidate: CandidateThread, newConceptId: number) => void;
  onDismiss: (candidate: CandidateThread) => void;
}

export default function ThreadConfirmation({
  candidate,
  onConfirm,
  onEdit,
  onDismiss,
}: ThreadConfirmationProps) {
  const activeConceptId = candidate.editedConceptId ?? candidate.conceptId;
  const [isEditing, setIsEditing] = useState(false);
  const [editSelection, setEditSelection] = useState<number[]>([activeConceptId]);

  if (candidate.status === "dismissed") return null;

  const concept = getConceptById(activeConceptId);
  if (!concept) return null;

  const startEditing = () => {
    setEditSelection([activeConceptId]);
    setIsEditing(true);
  };

  const saveEdit = () => {
    if (editSelection.length !== 1) return;
    onEdit(candidate, editSelection[0]);
    setIsEditing(false);
  };

  return (
    <Card className="border-plum-200 bg-plum-50/40">
      <div className="flex items-start gap-3">
        <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-plum-100">
          <Sparkles className="h-4.5 w-4.5 text-plum-600" strokeWidth={1.75} />
        </div>

        <div className="flex-1">
          {candidate.status === "confirmed" && !isEditing ? (
            <>
              <div className="flex items-center gap-2 text-sage-600">
                <Check className="h-4 w-4" strokeWidth={2} />
                <p className="text-sm font-medium">Added to your Threads.</p>
              </div>
              <p className="mt-1 text-[15px] text-charcoal-soft">{concept.name}</p>
            </>
          ) : isEditing ? (
            <>
              <p className="font-medium text-charcoal">Choose a different concept</p>
              <p className="mt-1 text-sm text-charcoal-soft">
                Pick whichever feels closer to what you meant — you know your
                experience best.
              </p>

              <div className="mt-3">
                <ThemeTagPicker
                  embedded
                  selectionMode="single"
                  selectedIds={editSelection}
                  onChange={setEditSelection}
                  defaultOpenBranch={concept.branch}
                />
              </div>

              <div className="mt-4 flex flex-wrap gap-2.5">
                <button
                  type="button"
                  onClick={saveEdit}
                  disabled={editSelection.length !== 1}
                  className="rounded-full border border-plum-300 px-4 py-2 text-sm font-medium text-plum-600 transition-colors hover:bg-plum-50 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Use this instead
                </button>
                <button
                  type="button"
                  onClick={() => setIsEditing(false)}
                  className="rounded-full px-4 py-2 text-sm font-medium text-charcoal-soft transition-colors hover:bg-cream-dark"
                >
                  Cancel
                </button>
              </div>
            </>
          ) : (
            <>
              <p className="font-medium text-charcoal">
                Here's what I understood. Please confirm or edit.
              </p>
              <ul className="mt-3 flex flex-col gap-2 text-[15px] leading-relaxed text-charcoal-soft">
                <li className="flex gap-2.5"><span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-plum-300" />You had a disagreement about finances.</li>
                <li className="flex gap-2.5"><span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-plum-300" />You felt dismissed when expressing your feelings.</li>
                <li className="flex gap-2.5"><span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-plum-300" />The other person said you were overreacting.</li>
                <li className="flex gap-2.5"><span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-plum-300" />They apologized afterward.</li>
                <li className="flex gap-2.5"><span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-plum-300" />You mentioned this has happened before.</li>
              </ul>

              <div className="mt-4 flex flex-wrap gap-2.5">
                <button
                  type="button"
                  onClick={() => onConfirm(candidate)}
                  className="flex items-center gap-1.5 rounded-full border border-sage-300 px-4 py-2 text-sm font-medium text-sage-600 transition-colors hover:bg-sage-50"
                >
                  <Check className="h-3.5 w-3.5" strokeWidth={2} />
                  That's right
                </button>
                <button
                  type="button"
                  onClick={startEditing}
                  className="flex items-center gap-1.5 rounded-full border border-plum-300 px-4 py-2 text-sm font-medium text-plum-600 transition-colors hover:bg-plum-50"
                >
                  <Pencil className="h-3.5 w-3.5" strokeWidth={1.75} />
                  Partly
                </button>
                <button
                  type="button"
                  onClick={() => onDismiss(candidate)}
                  className="flex items-center gap-1.5 rounded-full border border-plum-100 px-4 py-2 text-sm font-medium text-charcoal-soft transition-colors hover:bg-cream-dark"
                >
                  <X className="h-3.5 w-3.5" strokeWidth={1.75} />
                  Not quite
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </Card>
  );
}
