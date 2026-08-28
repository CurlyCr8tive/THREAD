import { useMemo, useState } from "react";
import {
  Search,
  MessageCircle,
  Heart,
  HeartPulse,
  ShieldCheck,
  Scale,
  Waves,
  CloudRain,
  Users,
  type LucideIcon,
} from "lucide-react";
import Card from "../components/Card";
import { getAllBranches, getAllConcepts } from "../data/usePsychologyIndex";
import type { PsychologyConcept } from "../types/psychology";

const branchIcons: Record<string, LucideIcon> = {
  "Interpersonal Communication": MessageCircle,
  "Relationship Psychology": Heart,
  "Trauma Psychology": HeartPulse,
  "Emotional Safety": ShieldCheck,
  "Coercive Control": Scale,
  "Neurodivergent Communication": Waves,
  Grief: CloudRain,
  "Family Systems": Users,
};

function matches(concept: PsychologyConcept, query: string): boolean {
  if (!query) return true;
  const needle = query.toLowerCase();
  return (
    concept.name.toLowerCase().includes(needle) ||
    concept.definition.toLowerCase().includes(needle) ||
    concept.tags.some((tag) => tag.toLowerCase().includes(needle))
  );
}

function ConceptCard({ concept }: { concept: PsychologyConcept }) {
  return (
    <Card padded={false} className="flex flex-col p-5">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <h3 className="text-[15px] font-medium text-charcoal">{concept.name}</h3>
        {concept.confidence === "lower" && (
          <span
            title={concept.confidence_note ?? undefined}
            className="shrink-0 rounded-full bg-lavender-100 px-2.5 py-1 text-[10px] font-medium text-lavender-600"
          >
            Clinically influential, not peer-reviewed
          </span>
        )}
      </div>

      <p className="mt-2 text-sm leading-relaxed text-charcoal-soft">
        {concept.definition}
      </p>

      <p className="mt-3 text-xs leading-relaxed text-charcoal-soft/70 italic">
        {concept.research_basis}
      </p>

      {concept.signs_in_entry && (
        <div className="mt-3 rounded-xl bg-cream-dark/60 px-3.5 py-2.5">
          <p className="text-[11px] font-medium tracking-wide text-plum-500 uppercase">
            What this might look like
          </p>
          <p className="mt-1 text-sm text-charcoal-soft italic">
            "{concept.signs_in_entry}"
          </p>
        </div>
      )}

      <div className="mt-3 flex flex-wrap gap-1.5">
        {concept.tags.map((tag) => (
          <span
            key={tag}
            className="rounded-full bg-sage-100 px-2 py-0.5 text-[10px] text-sage-600"
          >
            {tag.replace(/_/g, " ")}
          </span>
        ))}
      </div>
    </Card>
  );
}

export default function Learn() {
  const [query, setQuery] = useState("");
  const branches = useMemo(() => getAllBranches(), []);
  const allConcepts = useMemo(() => getAllConcepts(), []);

  const groups = useMemo(() => {
    return branches
      .map((branch) => ({
        branch,
        concepts: allConcepts.filter(
          (concept) => concept.branch === branch && matches(concept, query)
        ),
      }))
      .filter((group) => group.concepts.length > 0);
  }, [branches, allConcepts, query]);

  return (
    <div className="mx-auto max-w-5xl px-10 py-12">
      <header className="mb-6">
        <h1 className="font-serif-display text-3xl text-plum-900">Learn</h1>
        <p className="mt-2 max-w-2xl text-[15px] text-charcoal-soft">
          A library of research-informed concepts about communication and
          relationships — here for you to explore at your own pace, on your
          own terms. Nothing here is a diagnosis of you or anyone else.
        </p>
      </header>

      <div className="relative mb-8 max-w-md">
        <Search
          className="pointer-events-none absolute top-1/2 left-4 h-4 w-4 -translate-y-1/2 text-charcoal-soft/60"
          strokeWidth={1.75}
        />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder='Search concepts, e.g. "boundaries" or "repair"'
          className="w-full rounded-full border border-plum-100 bg-paper py-2.5 pr-4 pl-11 text-sm text-charcoal placeholder:text-charcoal-soft/50 focus:border-plum-300 focus:outline-none"
        />
      </div>

      {groups.length === 0 && (
        <p className="text-sm text-charcoal-soft">
          Nothing matches "{query}" yet. Try a different word.
        </p>
      )}

      <div className="flex flex-col gap-10">
        {groups.map(({ branch, concepts }) => {
          const Icon = branchIcons[branch] ?? MessageCircle;
          return (
            <section key={branch}>
              <div className="mb-4 flex items-center gap-2.5">
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-plum-100">
                  <Icon className="h-4 w-4 text-plum-600" strokeWidth={1.75} />
                </span>
                <h2 className="font-serif-display text-xl text-plum-900">
                  {branch}
                </h2>
                <span className="text-xs text-charcoal-soft/70">
                  {concepts.length} {concepts.length === 1 ? "concept" : "concepts"}
                </span>
              </div>
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {concepts.map((concept) => (
                  <ConceptCard key={concept.id} concept={concept} />
                ))}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
