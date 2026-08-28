import { Sparkles } from "lucide-react";
import Card from "../components/Card";
import { demoPatterns, type PatternStatus } from "../data/demoThreads";
import { getBranchColor } from "../data/branchColors";
import { getConceptById } from "../data/usePsychologyIndex";

interface PatternsProps {
  onExplore: () => void;
}

const statusStyles: Record<PatternStatus, string> = {
  Noticed: "bg-sage-100 text-sage-600",
  Emerging: "bg-lavender-100 text-lavender-600",
  Confirmed: "bg-plum-100 text-plum-700",
};

export default function Patterns({ onExplore }: PatternsProps) {
  return (
    <div className="mx-auto max-w-4xl px-10 py-12">
      <header className="mb-6">
        <h1 className="font-serif-display text-3xl text-plum-900">Your Patterns</h1>
        <p className="mt-2 max-w-2xl text-[15px] text-charcoal-soft">
          These are recurring themes noticed across your threads. They're
          offered as possibilities worth exploring together — not conclusions
          about you or anyone else.
        </p>
      </header>

      <Card className="mb-6 flex items-start gap-3 bg-plum-50/50">
        <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-plum-100">
          <Sparkles className="h-4.5 w-4.5 text-plum-600" strokeWidth={1.75} />
        </div>
        <p className="text-[15px] text-charcoal-soft">
          Thread evaluates interactions, not people. A pattern showing up here
          reflects what's in your entries so far, and it's always open to
          your correction.
        </p>
      </Card>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {demoPatterns.map((pattern) => {
          const concept = getConceptById(pattern.conceptId);
          if (!concept) return null;
          const color = getBranchColor(concept.branch);
          return (
            <Card key={pattern.id} className="flex flex-col">
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className={`flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium ${color.bg} ${color.text}`}
                >
                  <span className={`h-1.5 w-1.5 rounded-full ${color.dot}`} />
                  {concept.name}
                </span>
                <span
                  className={`rounded-full px-3 py-1 text-xs font-medium ${statusStyles[pattern.status]}`}
                >
                  {pattern.status}
                </span>
                {concept.confidence === "lower" && (
                  <span
                    title={concept.confidence_note ?? undefined}
                    className="rounded-full bg-lavender-100 px-2.5 py-1 text-[10px] font-medium text-lavender-600"
                  >
                    Clinically influential, not peer-reviewed
                  </span>
                )}
              </div>

              <h2 className="mt-3 text-lg font-medium text-charcoal">
                {pattern.name}
              </h2>
              <p className="text-xs text-charcoal-soft/70">{concept.branch}</p>
              <p className="mt-1.5 flex-1 text-[15px] leading-relaxed text-charcoal-soft">
                {pattern.summary}
              </p>

              <div className="mt-4 flex items-center justify-between">
                <p className="text-xs text-charcoal-soft/80">
                  Appeared in {pattern.occurrences} entries
                </p>
                {pattern.hasDeepDive ? (
                  <button
                    onClick={onExplore}
                    className="text-sm font-medium text-plum-600 hover:underline"
                  >
                    Explore together &rsaquo;
                  </button>
                ) : (
                  <span className="text-xs text-charcoal-soft/50">
                    Still gathering entries
                  </span>
                )}
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
