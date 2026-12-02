import { useEffect, useState } from "react";
import AuthGuard from "./components/AuthGuard";
import { useAuth } from "./lib/auth/useAuth";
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
import type { CandidateThread, JournalEntry, IncidentRecord } from "./types/journal";
import {
  createIncident,
  updateIncident,
  linkIncidents,
  unlinkIncidents,
} from "./features/incidentRecorder/model";
import type {
  CreateIncidentInput,
  UpdateIncidentInput,
} from "./features/incidentRecorder/model";
import { useLocalStorage } from "./hooks/useLocalStorage";
import { useEntrySync } from "./hooks/useEntrySync";
import { useIncidentSync } from "./hooks/useIncidentSync";
import { useEntriesLoad } from "./hooks/useEntriesLoad";
import { useIncidentsLoad } from "./hooks/useIncidentsLoad";
import { useEntriesRealtimeSync } from "./hooks/useEntriesRealtimeSync";
import { useIncidentsRealtimeSync } from "./hooks/useIncidentsRealtimeSync";
import { useLinkedIncidents } from "./hooks/useLinkedIncidents";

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

function AppContent() {
  const [activePage, setActivePage] = useState<PageId>("today");
  const [journalEntries, setJournalEntries] = useLocalStorage<JournalEntry[]>("thread_entries", []);
  const [candidates, setCandidates] = useLocalStorage<CandidateThread[]>("thread_candidates", []);
  const [incidents, setIncidents] = useLocalStorage<IncidentRecord[]>("thread_incidents", []);
  const { user, signOut } = useAuth();
  
  // Phase 6.3A: Database write sync hooks
  const { saveEntry, error: entryError } = useEntrySync();
  const { 
    createIncident: createIncidentDB, 
    updateIncident: updateIncidentDB,
    error: incidentError
  } = useIncidentSync();

  // Phase 6.3B: Database read hooks - Load entries and incidents from Supabase on startup
  const { 
    entries: dbEntries, 
    loading: _loadingEntries, 
    error: _entriesLoadError,
    isFromDatabase: entriesFromDb 
  } = useEntriesLoad();
  const { 
    incidents: dbIncidents, 
    loading: _loadingIncidents, 
    error: _incidentsLoadError,
    isFromDatabase: incidentsFromDb 
  } = useIncidentsLoad();

  // Phase 6.3C: Real-time sync hooks - Subscribe to database changes
  const { isSubscribed: _entriesSubscribed } = useEntriesRealtimeSync((payload) => {
    if (payload.action === 'INSERT') {
      setJournalEntries(prev => [payload.entry, ...prev]);
      console.log('✓ Entry added in real-time:', payload.entry.id);
    } else if (payload.action === 'UPDATE') {
      setJournalEntries(prev => prev.map(e => e.id === payload.entry.id ? payload.entry : e));
      console.log('✓ Entry updated in real-time:', payload.entry.id);
    } else if (payload.action === 'DELETE') {
      setJournalEntries(prev => prev.filter(e => e.id !== payload.entry.id));
      console.log('✓ Entry deleted in real-time:', payload.entry.id);
    }
  });

  const { isSubscribed: _incidentsSubscribed } = useIncidentsRealtimeSync((payload) => {
    if (payload.action === 'INSERT') {
      setIncidents(prev => [payload.incident, ...prev]);
      console.log('✓ Incident added in real-time:', payload.incident.id);
    } else if (payload.action === 'UPDATE') {
      setIncidents(prev => prev.map(i => i.id === payload.incident.id ? payload.incident : i));
      console.log('✓ Incident updated in real-time:', payload.incident.id);
    } else if (payload.action === 'DELETE') {
      setIncidents(prev => prev.filter(i => i.id !== payload.incident.id));
      console.log('✓ Incident deleted in real-time:', payload.incident.id);
    }
  });

  // Phase 6.3C: Load linked incidents for all incidents
  const { linkedIncidents: _linkedIncidents } = useLinkedIncidents(incidents);

  // Phase 6.3B: Synchronize database-loaded entries to state
  // This runs once when entries are loaded from database
  useEffect(() => {
    if (entriesFromDb && dbEntries.length > 0) {
      setJournalEntries(dbEntries);
      console.log(`Phase 6.3B: Loaded ${dbEntries.length} entries from Supabase database`);
    }
  }, [entriesFromDb, dbEntries.length]); // Only sync when database load completes

  // Phase 6.3B: Synchronize database-loaded incidents to state
  // This runs once when incidents are loaded from database
  useEffect(() => {
    if (incidentsFromDb && dbIncidents.length > 0) {
      setIncidents(dbIncidents);
      console.log(`Phase 6.3B: Loaded ${dbIncidents.length} incidents from Supabase database`);
    }
  }, [incidentsFromDb, dbIncidents.length]); // Only sync when database load completes

  const navigate = (page: PageId) => setActivePage(page);

  // Phase 6.3: Enhanced addJournalEntry with database sync
  const addJournalEntry = async (entry: JournalEntry) => {
    // Optimistic update: add to local state immediately
    setJournalEntries((prev) => [entry, ...prev]);
    
    // Attempt to sync to database
    const success = await saveEntry(entry);
    
    // If sync fails, error will be in entryError state
    // The entry is still in localStorage as fallback
    if (!success) {
      console.warn("Failed to sync entry to Supabase, using localStorage fallback", entryError);
    }
  };

  const addCandidate = (candidate: CandidateThread) => {
    setCandidates((prev) => [...prev, candidate]);
  };

  const updateCandidate = (id: string, updates: Partial<CandidateThread>) => {
    setCandidates((prev) =>
      prev.map((c) => (c.id === id ? { ...c, ...updates } : c))
    );
  };

  // Phase 3: Incident handlers
  const addIncident = async (data: CreateIncidentInput) => {
    // Create incident locally
    const incident = createIncident(data);
    setIncidents((prev) => [...prev, incident]);
    
    // Attempt to sync to database
    const success = await createIncidentDB(data);
    
    // If sync fails, error will be in incidentError state
    // The incident is still in localStorage as fallback
    if (!success) {
      console.warn("Failed to sync incident to Supabase, using localStorage fallback", incidentError);
    }
    
    return incident;
  };

  const updateIncidentRecord = async (
    incidentId: string,
    updates: UpdateIncidentInput
  ) => {
    // Update locally
    setIncidents((prev) =>
      prev.map((inc) => (inc.id === incidentId ? updateIncident(inc, updates) : inc))
    );
    
    // Attempt to sync to database
    const success = await updateIncidentDB(incidentId, updates);
    
    // If sync fails, error will be in incidentError state
    // The update is still in localStorage as fallback
    if (!success) {
      console.warn("Failed to sync incident update to Supabase, using localStorage fallback", incidentError);
    }
  };

  const linkTwoIncidents = (incidentAId: string, incidentBId: string) => {
    const incA = incidents.find((i) => i.id === incidentAId);
    const incB = incidents.find((i) => i.id === incidentBId);
    if (!incA || !incB) return;

    const [linked1, linked2] = linkIncidents(incA, incB);
    setIncidents((prev) =>
      prev.map((inc) =>
        inc.id === linked1.id ? linked1 : inc.id === linked2.id ? linked2 : inc
      )
    );
  };

  const unlinkTwoIncidents = (incidentAId: string, incidentBId: string) => {
    const incA = incidents.find((i) => i.id === incidentAId);
    const incB = incidents.find((i) => i.id === incidentBId);
    if (!incA || !incB) return;

    const [unlinked1, unlinked2] = unlinkIncidents(incA, incB);
    setIncidents((prev) =>
      prev.map((inc) =>
        inc.id === unlinked1.id ? unlinked1 : inc.id === unlinked2.id ? unlinked2 : inc
      )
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
            incidents={incidents}
            onConfirmCandidate={(c) => updateCandidate(c.id, { status: "confirmed" })}
            onEditCandidate={(c, newConceptId) =>
              updateCandidate(c.id, { editedConceptId: newConceptId, status: "confirmed" })
            }
            onDismissCandidate={(c) => updateCandidate(c.id, { status: "dismissed" })}
          />
        );
      case "patterns":
        return (
          <Patterns
            onExplore={() => navigate("explore-theme")}
            journalEntries={journalEntries}
            incidents={incidents}
            onLinkIncidents={linkTwoIncidents}
            onUnlinkIncidents={unlinkTwoIncidents}
          />
        );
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
            incidents={incidents}
            onSaveIncident={addIncident}
            onUpdateIncident={updateIncidentRecord}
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
    <div className="flex h-screen w-full flex-col overflow-hidden bg-cream md:flex-row">
      <Sidebar activePage={activePage} onNavigate={navigate} user={user} onSignOut={signOut} />
      <main className="min-w-0 flex-1 overflow-y-auto">{renderPage()}</main>
    </div>
  );
}

function App() {
  return (
    <AuthGuard>
      <AppContent />
    </AuthGuard>
  );
}

export default App;
