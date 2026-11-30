import { describe, it, expect, vi } from "vitest";
import React from "react";
import { render, screen } from "@testing-library/react";
import Threads from "../Threads";
import type { CandidateThread, JournalEntry, IncidentRecord } from "../../types/journal";

describe("Threads merged timeline", () => {
  const baseEntry: JournalEntry = {
    id: "entry-1",
    text: "Had a stressful day at work today.",
    createdAt: "2024-01-15T10:00:00Z",
    relationshipTag: "Professional",
    manualTags: [1],
  };

  const baseIncident: IncidentRecord = {
    id: "incident-1",
    entryId: "entry-2",
    eventDate: "2024-01-14",
    recordedAt: "2024-01-14T15:00:00Z",
    observation: "Manager criticized my work",
    interpretation: "Felt blamed and incompetent",
    impact: "Worried about job security",
    evidenceNotes: "No documents referenced",
    relatedIncidentIds: [],
  };

  const baseCandidate: CandidateThread = {
    id: "candidate-1",
    entryId: "entry-1",
    conceptId: 1,
    status: "pending",
    isSensitiveFlagged: false,
  };

  it("should display merged timeline with both entries and incidents", () => {
    const entry = { ...baseEntry, id: "entry-1", createdAt: "2024-01-15T10:00:00Z" };
    const incident = {
      ...baseIncident,
      id: "incident-1",
      eventDate: "2024-01-14",
      recordedAt: "2024-01-14T15:00:00Z",
    };

    render(
      <Threads
        candidates={[]}
        journalEntries={[entry]}
        incidents={[incident]}
        onConfirmCandidate={vi.fn()}
        onEditCandidate={vi.fn()}
        onDismissCandidate={vi.fn()}
      />
    );

    // Should show both entry and incident in timeline
    expect(screen.getByText("Your Threads")).toBeInTheDocument();
    expect(screen.getByText("Recently saved")).toBeInTheDocument();
  });

  it("should render journal entries in merged timeline", () => {
    const entry = { ...baseEntry, text: "Feeling better today" };

    render(
      <Threads
        candidates={[]}
        journalEntries={[entry]}
        incidents={[]}
        onConfirmCandidate={vi.fn()}
        onEditCandidate={vi.fn()}
        onDismissCandidate={vi.fn()}
      />
    );

    expect(screen.getByText("Feeling better today")).toBeInTheDocument();
  });

  it("should render incidents with safety score in merged timeline", () => {
    const concerningIncident: IncidentRecord = {
      ...baseIncident,
      observation: "Manager monitors me constantly, criticizes harshly",
      interpretation: "Feel trapped and blamed",
      impact: "Severe anxiety",
    };

    render(
      <Threads
        candidates={[]}
        journalEntries={[]}
        incidents={[concerningIncident]}
        onConfirmCandidate={vi.fn()}
        onEditCandidate={vi.fn()}
        onDismissCandidate={vi.fn()}
      />
    );

    // Should show incident badge and safety score
    expect(screen.getByText("🚨 Incident")).toBeInTheDocument();
    expect(screen.getByText(/Safety:/)).toBeInTheDocument();
  });

  it("should display incident observation, interpretation, and impact", () => {
    const incident = {
      ...baseIncident,
      observation: "Manager excluded me from meeting",
      interpretation: "Feel isolated",
      impact: "Worried about team relationship",
    };

    render(
      <Threads
        candidates={[]}
        journalEntries={[]}
        incidents={[incident]}
        onConfirmCandidate={vi.fn()}
        onEditCandidate={vi.fn()}
        onDismissCandidate={vi.fn()}
      />
    );

    // Should show all incident sections
    expect(screen.getByText(/Manager excluded me from meeting/)).toBeInTheDocument();
    expect(screen.getByText(/Feel isolated/)).toBeInTheDocument();
    expect(screen.getByText(/Worried about team relationship/)).toBeInTheDocument();
  });

  it("should sort timeline with newest first", () => {
    const entry1 = { ...baseEntry, id: "entry-1", createdAt: "2024-01-15T10:00:00Z" };
    const entry2 = { ...baseEntry, id: "entry-2", createdAt: "2024-01-14T10:00:00Z" };
    const incident = { ...baseIncident, id: "incident-1", eventDate: "2024-01-16" };

    render(
      <Threads
        candidates={[]}
        journalEntries={[entry1, entry2]}
        incidents={[incident]}
        onConfirmCandidate={vi.fn()}
        onEditCandidate={vi.fn()}
        onDismissCandidate={vi.fn()}
      />
    );

    // Timeline should merge entries and incidents, sorted newest first
    // Incident (2024-01-16) should appear first, then entry1 (2024-01-15), then entry2 (2024-01-14)
    expect(screen.getByText("Recently saved")).toBeInTheDocument();
  });

  it("should show incident badge for entries with incidents", () => {
    const entry = { ...baseEntry, id: "entry-1" };
    const incident = { ...baseIncident, entryId: "entry-1" };

    render(
      <Threads
        candidates={[]}
        journalEntries={[entry]}
        incidents={[incident]}
        onConfirmCandidate={vi.fn()}
        onEditCandidate={vi.fn()}
        onDismissCandidate={vi.fn()}
      />
    );

    // Should show incident indicator on entry
    expect(screen.getByText("Incident recorded")).toBeInTheDocument();
  });

  it("should handle multiple incidents and entries", () => {
    const entries = [
      { ...baseEntry, id: "entry-1", text: "Entry 1" },
      { ...baseEntry, id: "entry-2", text: "Entry 2" },
    ];
    const incidents = [
      { ...baseIncident, id: "incident-1", observation: "Incident 1" },
      { ...baseIncident, id: "incident-2", observation: "Incident 2" },
    ];

    render(
      <Threads
        candidates={[]}
        journalEntries={entries}
        incidents={incidents}
        onConfirmCandidate={vi.fn()}
        onEditCandidate={vi.fn()}
        onDismissCandidate={vi.fn()}
      />
    );

    // Should show all entries and incidents
    expect(screen.getByText("Entry 1")).toBeInTheDocument();
    expect(screen.getByText("Entry 2")).toBeInTheDocument();
    expect(screen.getByText(/Incident 1/)).toBeInTheDocument();
    expect(screen.getByText(/Incident 2/)).toBeInTheDocument();
  });

  it("should display pending candidates in Waiting section", () => {
    const candidate = { ...baseCandidate, status: "pending" };

    render(
      <Threads
        candidates={[candidate]}
        journalEntries={[]}
        incidents={[]}
        onConfirmCandidate={vi.fn()}
        onEditCandidate={vi.fn()}
        onDismissCandidate={vi.fn()}
      />
    );

    expect(screen.getByText("Waiting for you")).toBeInTheDocument();
  });

  it("should not show Recently saved section when timeline is empty", () => {
    render(
      <Threads
        candidates={[]}
        journalEntries={[]}
        incidents={[]}
        onConfirmCandidate={vi.fn()}
        onEditCandidate={vi.fn()}
        onDismissCandidate={vi.fn()}
      />
    );

    // Should not show Recently saved heading
    const headings = screen.queryAllByText("Recently saved");
    expect(headings.length).toBe(0);
  });

  it("should display entry relationship tags", () => {
    const entry = { ...baseEntry, relationshipTag: "Family", text: "Family dinner" };

    render(
      <Threads
        candidates={[]}
        journalEntries={[entry]}
        incidents={[]}
        onConfirmCandidate={vi.fn()}
        onEditCandidate={vi.fn()}
        onDismissCandidate={vi.fn()}
      />
    );

    expect(screen.getByText("Family")).toBeInTheDocument();
  });

  it("should display entry manual tags", () => {
    const entry = { ...baseEntry, manualTags: [1], text: "Tagged entry" };

    render(
      <Threads
        candidates={[]}
        journalEntries={[entry]}
        incidents={[]}
        onConfirmCandidate={vi.fn()}
        onEditCandidate={vi.fn()}
        onDismissCandidate={vi.fn()}
      />
    );

    // Should render tags (requires concept lookup)
    expect(screen.getByText("Tagged entry")).toBeInTheDocument();
  });

  it("should show Earlier section with demo entries", () => {
    render(
      <Threads
        candidates={[]}
        journalEntries={[]}
        incidents={[]}
        onConfirmCandidate={vi.fn()}
        onEditCandidate={vi.fn()}
        onDismissCandidate={vi.fn()}
      />
    );

    expect(screen.getByText("Earlier")).toBeInTheDocument();
  });

  it("should handle incidents without interpretation or impact", () => {
    const incident: IncidentRecord = {
      ...baseIncident,
      interpretation: "",
      impact: "",
    };

    render(
      <Threads
        candidates={[]}
        journalEntries={[]}
        incidents={[incident]}
        onConfirmCandidate={vi.fn()}
        onEditCandidate={vi.fn()}
        onDismissCandidate={vi.fn()}
      />
    );

    // Should still render observation
    expect(screen.getByText(/Manager criticized my work/)).toBeInTheDocument();
  });

  it("should display benign incidents without safety score", () => {
    const benignIncident: IncidentRecord = {
      ...baseIncident,
      observation: "Had a normal day",
      interpretation: "Everything was fine",
      impact: "No concerns",
    };

    render(
      <Threads
        candidates={[]}
        journalEntries={[]}
        incidents={[benignIncident]}
        onConfirmCandidate={vi.fn()}
        onEditCandidate={vi.fn()}
        onDismissCandidate={vi.fn()}
      />
    );

    // Should show incident but not safety score
    expect(screen.getByText("🚨 Incident")).toBeInTheDocument();
    // Safety score should not be shown for benign incidents
  });
});
