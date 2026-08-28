import { useState } from "react";
import { Sparkles, Pencil, PenLine } from "lucide-react";
import Card from "../components/Card";
import ThemeTagPicker from "../components/ThemeTagPicker";
import ThreadConfirmation from "../components/ThreadConfirmation";
import SupportResourceMenu from "../components/SupportResourceMenu";
import type { CandidateThread } from "../types/journal";

interface TodayProps {
  onExplore: () => void;
  onNewEntry: () => void;
}

const tags = ["Relationship", "Conflict", "Finances", "Evening"];

// Demo fixture for this page's sample journal entry - the same role
// demoThreads.ts plays for Threads/Patterns. Concept 2 is "Validation":
// this entry is centered on feeling dismissed and told she was
// overreacting, which is most directly about the (missing) sense that
// her feelings made sense to the other person.
const SAMPLE_CANDIDATE: CandidateThread = {
  id: "today-sample-candidate",
  entryId: "today-sample-entry",
  conceptId: 2,
  status: "pending",
  editedConceptId: null,
  isSensitiveFlagged: false,
};

export default function Today({ onExplore, onNewEntry }: TodayProps) {
  const [candidate, setCandidate] = useState<CandidateThread | null>(null);
  const [taggedConceptIds, setTaggedConceptIds] = useState<number[]>([]);

  const handleConfirm = (c: CandidateThread) => {
    setCandidate({ ...c, status: "confirmed" });
  };

  const handleEdit = (c: CandidateThread, newConceptId: number) => {
    setCandidate({ ...c, editedConceptId: newConceptId, status: "confirmed" });
  };

  const handleDismiss = (c: CandidateThread) => {
    setCandidate({ ...c, status: "dismissed" });
  };

  return (
    <div className="mx-auto max-w-3xl px-10 py-12">
      <header className="mb-8 flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-sm text-plum-500">
            {new Date().toLocaleDateString(undefined, {
              month: "long",
              day: "numeric",
              year: "numeric",
            })}
          </p>
          <h1 className="mt-1 font-serif-display text-3xl text-plum-900">
            Welcome back, Cece
          </h1>
          <p className="mt-1 text-[15px] text-charcoal-soft">
            Your story is unfolding. Let's reflect together.
          </p>
        </div>
        <button
          type="button"
          onClick={onNewEntry}
          className="flex shrink-0 items-center gap-2 rounded-full bg-plum-600 px-5 py-2.5 text-sm font-medium text-cream shadow-sm transition-colors hover:bg-plum-700"
        >
          <PenLine className="h-4 w-4" strokeWidth={1.75} />
          New Entry
        </button>
      </header>

      <div className="flex flex-col gap-5">
        <Card>
          <div className="flex items-start justify-between gap-4">
            <h2 className="text-lg font-medium text-charcoal">
              Today's Journal Entry
            </h2>
            <button className="flex shrink-0 items-center gap-1.5 rounded-full border border-plum-300 px-3.5 py-1.5 text-sm text-plum-600 transition-colors hover:bg-plum-50">
              <Pencil className="h-3.5 w-3.5" strokeWidth={1.75} />
              Edit Entry
            </button>
          </div>
          <p className="mt-4 text-[15px] leading-relaxed text-charcoal">
            My partner and I argued again about money. I felt dismissed when
            I tried to explain how stressed I was about it. He said I was
            overreacting and that I always make things a big deal. Later he
            apologized and said he didn't mean it, but I still felt hurt.
            This isn't the first time this has happened.
          </p>
          <div className="mt-5 flex flex-wrap gap-2">
            {tags.map((tag) => (
              <span
                key={tag}
                className="rounded-full bg-rose-100 px-3.5 py-1.5 text-sm text-rose-500"
              >
                {tag}
              </span>
            ))}
          </div>

          <div className="mt-5 border-t border-plum-100/70 pt-5">
            <ThemeTagPicker
              selectedIds={taggedConceptIds}
              onChange={setTaggedConceptIds}
            />
          </div>
        </Card>

        {!candidate && (
          <Card className="border-plum-300/60 bg-plum-50/50">
            <div className="flex items-start gap-3">
              <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-plum-100">
                <Sparkles className="h-4.5 w-4.5 text-plum-600" strokeWidth={1.75} />
              </div>
              <div className="flex-1">
                <p className="font-medium text-charcoal">
                  I noticed a few themes in what you shared.
                </p>
                <p className="mt-1 text-[15px] text-charcoal-soft">
                  Would you like to explore them together?
                </p>
                <button
                  onClick={() => setCandidate(SAMPLE_CANDIDATE)}
                  className="mt-4 rounded-full bg-plum-600 px-5 py-2.5 text-sm font-medium text-cream shadow-sm transition-colors hover:bg-plum-700"
                >
                  Yes, let's explore
                </button>
              </div>
            </div>
          </Card>
        )}

        {candidate && candidate.status !== "dismissed" && (
          candidate.isSensitiveFlagged ? (
            <SupportResourceMenu />
          ) : (
            <ThreadConfirmation
              candidate={candidate}
              onConfirm={handleConfirm}
              onEdit={handleEdit}
              onDismiss={handleDismiss}
            />
          )
        )}

        {candidate?.status === "confirmed" && !candidate.isSensitiveFlagged && (
          <button
            onClick={onExplore}
            className="self-start rounded-2xl bg-sage-500/90 px-6 py-3 text-sm font-medium text-cream transition-colors hover:bg-sage-600"
          >
            Continue to explore this together
          </button>
        )}

        <p className="mt-2 text-center text-sm text-charcoal-soft/70">
          Your journal is private and encrypted. You're in control.
        </p>
      </div>
    </div>
  );
}
