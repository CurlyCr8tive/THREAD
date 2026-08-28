import { useMemo, useState } from "react";
import { Tag, Search, X } from "lucide-react";
import { getAllBranches, getAllConcepts, getConceptById } from "../data/usePsychologyIndex";

interface ThemeTagPickerProps {
  selectedIds: number[];
  onChange: (ids: number[]) => void;
  /** "multiple" (default) toggles ids in/out of the array; "single" replaces the whole selection with the clicked id. */
  selectionMode?: "multiple" | "single";
  /** When true, skips the toggle button + pill header and always renders the search/branch panel directly. */
  embedded?: boolean;
  /** Branch to pre-expand (and the rest stay collapsed) when the panel first opens. */
  defaultOpenBranch?: string;
}

export default function ThemeTagPicker({
  selectedIds,
  onChange,
  selectionMode = "multiple",
  embedded = false,
  defaultOpenBranch,
}: ThemeTagPickerProps) {
  const [isOpen, setIsOpen] = useState(embedded);
  const [query, setQuery] = useState("");

  const branches = useMemo(() => getAllBranches(), []);
  const allConcepts = useMemo(() => getAllConcepts(), []);
  const selectedConcepts = selectedIds
    .map((id) => getConceptById(id))
    .filter((c): c is NonNullable<typeof c> => Boolean(c));

  const toggle = (id: number) => {
    if (selectionMode === "single") {
      onChange(selectedIds.includes(id) ? [] : [id]);
      return;
    }
    if (selectedIds.includes(id)) {
      onChange(selectedIds.filter((existing) => existing !== id));
    } else {
      onChange([...selectedIds, id]);
    }
  };

  const needle = query.trim().toLowerCase();
  const groups = branches
    .map((branch) => ({
      branch,
      concepts: allConcepts.filter(
        (concept) =>
          concept.branch === branch &&
          (needle === "" || concept.name.toLowerCase().includes(needle))
      ),
    }))
    .filter((group) => group.concepts.length > 0);

  const panel = (
    <div
      className={
        embedded
          ? ""
          : "mt-3 rounded-2xl border border-plum-100 bg-cream-dark/40 p-4"
      }
    >
      {!embedded && (
        <p className="text-xs text-charcoal-soft">
          Optional — pick any concepts that feel relevant to this entry. You
          know your experience best; this is just a way to keep track of
          it for yourself.
        </p>
      )}

      <div className={`relative ${embedded ? "" : "mt-3"}`}>
        <Search
          className="pointer-events-none absolute top-1/2 left-3.5 h-3.5 w-3.5 -translate-y-1/2 text-charcoal-soft/60"
          strokeWidth={1.75}
        />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search concepts…"
          className="w-full rounded-full border border-plum-100 bg-paper py-2 pr-3 pl-9 text-sm text-charcoal placeholder:text-charcoal-soft/50 focus:border-plum-300 focus:outline-none"
        />
      </div>

      <div className="mt-3 flex max-h-64 flex-col gap-3 overflow-y-auto pr-1">
        {groups.map((group) => (
          <details
            key={group.branch}
            open={needle !== "" || group.branch === defaultOpenBranch}
          >
            <summary className="cursor-pointer text-xs font-medium tracking-wide text-plum-500 uppercase">
              {group.branch}
            </summary>
            <div className="mt-2 flex flex-wrap gap-2">
              {group.concepts.map((concept) => {
                const isSelected = selectedIds.includes(concept.id);
                return (
                  <button
                    key={concept.id}
                    type="button"
                    onClick={() => toggle(concept.id)}
                    className={`rounded-full px-3 py-1.5 text-xs font-medium transition-colors ${
                      isSelected
                        ? "bg-plum-600 text-cream"
                        : "bg-paper text-charcoal-soft hover:bg-plum-50"
                    }`}
                  >
                    {concept.name}
                  </button>
                );
              })}
            </div>
          </details>
        ))}
      </div>
    </div>
  );

  if (embedded) {
    return panel;
  }

  return (
    <div>
      <div className="flex flex-wrap items-center gap-2">
        {selectedConcepts.map((concept) => (
          <span
            key={concept.id}
            className="flex items-center gap-1.5 rounded-full bg-plum-100 py-1.5 pr-2 pl-3.5 text-sm text-plum-700"
          >
            {concept.name}
            <button
              type="button"
              onClick={() => toggle(concept.id)}
              aria-label={`Remove ${concept.name} tag`}
              className="rounded-full p-0.5 hover:bg-plum-200"
            >
              <X className="h-3 w-3" strokeWidth={2} />
            </button>
          </span>
        ))}
        <button
          type="button"
          onClick={() => setIsOpen((v) => !v)}
          className="flex items-center gap-1.5 rounded-full border border-dashed border-plum-300 px-3.5 py-1.5 text-sm text-plum-600 transition-colors hover:bg-plum-50"
        >
          <Tag className="h-3.5 w-3.5" strokeWidth={1.75} />
          {selectedConcepts.length > 0 ? "Tag more themes" : "Tag themes from the Psychology Index"}
        </button>
      </div>

      {isOpen && panel}
    </div>
  );
}
