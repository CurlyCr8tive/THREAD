import { useState } from "react";
import { Sparkles } from "lucide-react";
import Card from "../components/Card";
import { demoPatterns, type PatternStatus } from "../data/demoThreads";
import { getBranchColor } from "../data/branchColors";
import { getConceptById } from "../data/usePsychologyIndex";
import PatternSupport from "../features/patternSupport/PatternSupport";
import IncidentFilter from "../components/IncidentFilter";
import IncidentTimeline from "../components/IncidentTimeline";
import IncidentLinkingPanel from "../components/IncidentLinkingPanel";
import EntryDetailModal from "../components/EntryDetailModal";
import type { JournalEntry, IncidentRecord } from "../types/journal";

interface FilterSettings {
  searchText: string;
  sortBy: 'date' | 'relevance';
}

interface PatternsProps {
  onExplore: () => void;
  journalEntries: JournalEntry[];
  incidents: IncidentRecord[];
  onLinkIncidents: (incidentAId: string, incidentBId: string) => void;
  onUnlinkIncidents: (incidentAId: string, incidentBId: string) => void;
}

const statusStyles: Record<PatternStatus, string> = {
  Noticed: "bg-sage-100 text-sage-600",
  Emerging: "bg-lavender-100 text-lavender-600",
  Confirmed: "bg-plum-100 text-plum-700",
};

export default function Patterns({
  onExplore,
  journalEntries,
  incidents,
  onLinkIncidents: _onLinkIncidents,
  onUnlinkIncidents: _onUnlinkIncidents,
}: PatternsProps) {
  // Phase 4B: State for filtering, sorting, and selection
  const [filteredIncidents, setFilteredIncidents] = useState<IncidentRecord[]>(incidents);
  const [_filterSettings, setFilterSettings] = useState<FilterSettings>({ searchText: '', sortBy: 'date' });
  const [selectedIncident, setSelectedIncident] = useState<IncidentRecord | undefined>(undefined);
  const [selectedEntry, setSelectedEntry] = useState<JournalEntry | null>(null);
  const [linkedIncidents, setLinkedIncidents] = useState<IncidentRecord[]>([]);

  // Handle filter changes from IncidentFilter component
  const handleFilter = (filtered: IncidentRecord[], settings: FilterSettings) => {
    setFilteredIncidents(filtered);
    setFilterSettings(settings);
  };

  // Handle linking/unlinking incidents to entries
  const handleLinkIncident = (_entryId: string, incidentId: string) => {
    // Update selected entry's linked incidents
    const incident = incidents.find((inc) => inc.id === incidentId);
    if (incident) {
      setLinkedIncidents((prev) => {
        const alreadyLinked = prev.some((inc) => inc.id === incidentId);
        if (alreadyLinked) return prev;
        return [...prev, incident];
      });
    }
  };

  const handleUnlinkIncident = (_entryId: string, incidentId: string) => {
    setLinkedIncidents((prev) => prev.filter((inc) => inc.id !== incidentId));
  };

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

      {/* Phase 4B: Integrated Incident Management Section */}
      {incidents.length > 0 && (
        <div className="mt-8 border-t border-plum-100 pt-8 space-y-6">
          <div>
            <h2 className="mb-4 font-serif-display text-2xl text-plum-900">
              Incident Management
            </h2>
            <p className="text-sm text-charcoal-soft mb-6">
              Search, filter, and explore your documented incidents across time.
            </p>
          </div>

          {/* Filter Component */}
          <IncidentFilter incidents={incidents} onFilter={handleFilter} />

          {/* Timeline Component */}
          <IncidentTimeline
            incidents={filteredIncidents}
            selectedIncident={selectedIncident}
            onSelectIncident={setSelectedIncident}
          />

          {/* Linking Panel - shown when an incident is selected */}
          {selectedIncident && (
            <IncidentLinkingPanel
              entry={{
                id: 'temp-entry',
                text: 'Selected Incident',
                createdAt: selectedIncident.recordedAt,
                relationshipTag: null,
                manualTags: [],
              }}
              incidents={filteredIncidents}
              linkedIncidents={linkedIncidents}
              onLink={handleLinkIncident}
              onUnlink={handleUnlinkIncident}
            />
          )}

          {/* Entry Detail Modal */}
          {selectedEntry && (
            <EntryDetailModal
              entry={selectedEntry}
              incidents={incidents}
              onClose={() => setSelectedEntry(null)}
            />
          )}
        </div>
      )}

      <PatternSupport entries={journalEntries} />
    </div>
  );
}
