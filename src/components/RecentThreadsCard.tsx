import { getConceptById } from "../data/usePsychologyIndex";
import { getBranchColor } from "../data/branchColors";

interface RecentThread {
  id: string;
  date: string;
  conceptIds: number[];
  excerpt: string;
}

// Mapping notes: same strand -> concept migration as demoThreads.ts
// (conflict -> 11 Conflict, trust -> 16 Trust, affection -> 12 Emotional Safety).
const recentThreads: RecentThread[] = [
  {
    id: "jul-4",
    date: "Jul 4",
    conceptIds: [11],
    excerpt: "Felt dismissed when I tried to explain how stressed I was.",
  },
  {
    id: "jul-1",
    date: "Jul 1",
    conceptIds: [16, 12],
    excerpt: "He listened without checking his phone.",
  },
  {
    id: "jun-27",
    date: "Jun 27",
    conceptIds: [11],
    excerpt: "He said I was being dramatic when I got upset.",
  },
];

export default function RecentThreadsCard() {
  return (
    <div className="w-56 shrink-0 rounded-2xl border border-gold-300/50 bg-gradient-to-b from-[#faf1dd] to-[#f3e6c8] p-5 shadow-md">
      <h2 className="font-serif-display text-lg text-plum-900">Recent Threads</h2>
      <ul className="mt-4 flex flex-col gap-4">
        {recentThreads.map((entry, i) => (
          <li
            key={entry.id}
            className={`${i > 0 ? "border-t border-gold-300/40 pt-3" : ""}`}
          >
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
              <p className="text-xs font-medium text-plum-600">{entry.date}</p>
              {entry.conceptIds.map((conceptId) => {
                const concept = getConceptById(conceptId);
                if (!concept) return null;
                const color = getBranchColor(concept.branch);
                return (
                  <span
                    key={conceptId}
                    className="flex items-center gap-1 text-[10px] font-medium text-charcoal-soft"
                  >
                    <span className={`h-1.5 w-1.5 rounded-full ${color.dot}`} />
                    {concept.name}
                  </span>
                );
              })}
            </div>
            <p className="mt-1.5 text-xs leading-snug text-charcoal-soft">
              "{entry.excerpt}"
            </p>
          </li>
        ))}
      </ul>
      <button
        type="button"
        className="mt-4 text-xs font-medium text-plum-600 hover:underline"
      >
        View all threads &rsaquo;
      </button>
    </div>
  );
}
