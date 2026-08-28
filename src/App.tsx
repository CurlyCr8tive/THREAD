import { useState } from "react";
import Sidebar from "./components/Sidebar";
import Today from "./pages/Today";
import ExploreTheme from "./pages/ExploreTheme";
import Threads from "./pages/Threads";
import Patterns from "./pages/Patterns";
import Tapestry from "./pages/Tapestry";
import Sanctuary from "./pages/Sanctuary";
import Learn from "./pages/Learn";
import NewEntry from "./pages/NewEntry";
import Settings from "./pages/Settings";
import Placeholder from "./pages/Placeholder";
import type { CandidateThread, JournalEntry } from "./types/journal";

export type PageId =
  | "today"
  | "journal"
  | "threads"
  | "patterns"
  | "tapestry"
  | "learn"
  | "sanctuary"
  | "profile"
  | "settings"
  | "explore-theme"
  | "new-entry";

function App() {
  const [activePage, setActivePage] = useState<PageId>("today");
  const [journalEntries, setJournalEntries] = useState<JournalEntry[]>([]);
  const [candidates, setCandidates] = useState<CandidateThread[]>([]);

  const navigate = (page: PageId) => setActivePage(page);

  const addJournalEntry = (entry: JournalEntry) => {
    setJournalEntries((prev) => [entry, ...prev]);
  };

  const addCandidate = (candidate: CandidateThread) => {
    setCandidates((prev) => [...prev, candidate]);
  };

  const updateCandidate = (id: string, updates: Partial<CandidateThread>) => {
    setCandidates((prev) =>
      prev.map((c) => (c.id === id ? { ...c, ...updates } : c))
    );
  };

  // Once dismissed, a concept should never be re-suggested for that same
  // entry - this is checked before a freshly generated candidate is ever
  // surfaced or stored.
  const dismissedPairs = candidates
    .filter((c) => c.status === "dismissed")
    .map((c) => `${c.entryId}:${c.conceptId}`);

  const renderPage = () => {
    switch (activePage) {
      case "today":
        return (
          <Today
            onExplore={() => navigate("explore-theme")}
            onNewEntry={() => navigate("new-entry")}
          />
        );
      case "explore-theme":
        return <ExploreTheme onBack={() => navigate("today")} />;
      case "threads":
        return (
          <Threads
            candidates={candidates}
            journalEntries={journalEntries}
            onConfirmCandidate={(c) => updateCandidate(c.id, { status: "confirmed" })}
            onEditCandidate={(c, newConceptId) =>
              updateCandidate(c.id, { editedConceptId: newConceptId, status: "confirmed" })
            }
            onDismissCandidate={(c) => updateCandidate(c.id, { status: "dismissed" })}
          />
        );
      case "patterns":
        return <Patterns onExplore={() => navigate("explore-theme")} />;
      case "tapestry":
        return <Tapestry onNewEntry={() => navigate("new-entry")} />;
      case "sanctuary":
        return <Sanctuary />;
      case "new-entry":
        return (
          <NewEntry
            dismissedPairs={dismissedPairs}
            onSaveEntry={addJournalEntry}
            onAddCandidate={addCandidate}
            onUpdateCandidate={updateCandidate}
          />
        );
      case "journal":
        return (
          <Placeholder
            title="Journal"
            description="A private, chronological record of everything you've reflected on. This space is for you — searchable, quiet, and always yours to revisit."
          />
        );
      case "learn":
        return <Learn />;
      case "profile":
        return (
          <Placeholder
            title="Profile"
            description="Your account, privacy settings, and preferences for how Thread supports your reflection practice."
          />
        );
      case "settings":
        return <Settings />;
    }
  };

  return (
    <div className="flex h-screen w-full overflow-hidden bg-cream">
      <Sidebar activePage={activePage} onNavigate={navigate} />
      <main className="flex-1 overflow-y-auto">{renderPage()}</main>
    </div>
  );
}

export default App;
