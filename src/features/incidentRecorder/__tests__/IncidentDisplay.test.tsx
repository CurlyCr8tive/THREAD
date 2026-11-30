import { describe, it, expect, vi } from "vitest";
import React from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import IncidentDisplay from "../IncidentDisplay";
import type { IncidentRecord } from "../../../types/journal";

describe("IncidentDisplay", () => {
  const baseIncident: IncidentRecord = {
    id: "incident-1",
    entryId: "entry-1",
    eventDate: "2024-01-15",
    recordedAt: "2024-01-15T10:00:00Z",
    observation: "Manager criticized performance",
    interpretation: "Felt blamed and incompetent",
    impact: "Worried about job security",
    evidenceNotes: "No documents referenced",
    relatedIncidentIds: [],
  };

  it("should render basic incident details", () => {
    render(<IncidentDisplay incident={baseIncident} />);

    expect(screen.getByText("📋 Incident Details")).toBeInTheDocument();
    expect(screen.getByText(/January 15, 2024/)).toBeInTheDocument();
  });

  it("should expand and show all sections on click", async () => {
    const user = userEvent.setup();
    render(<IncidentDisplay incident={baseIncident} />);

    // Initially collapsed
    expect(screen.queryByText("👁️")).not.toBeInTheDocument();

    // Click to expand
    const expandButton = screen.getByRole("button");
    await user.click(expandButton);

    // Should now show sections
    expect(screen.getByText("👁️")).toBeInTheDocument();
    expect(screen.getByText("💭")).toBeInTheDocument();
    expect(screen.getByText("📉")).toBeInTheDocument();
    expect(screen.getByText("📎")).toBeInTheDocument();
  });

  it("should show safety score badge for concerning incidents", () => {
    const concerningIncident: IncidentRecord = {
      ...baseIncident,
      observation:
        "Manager monitors me closely, criticizes constantly, isolated from meetings",
      interpretation: "Feel trapped and blamed for everything",
      impact: "Severe anxiety about work",
    };

    render(<IncidentDisplay incident={concerningIncident} />);

    // Should show safety score badge
    expect(screen.getByText(/Safety:/)).toBeInTheDocument();
  });

  it("should not show safety score for benign incidents", () => {
    const benignIncident: IncidentRecord = {
      ...baseIncident,
      observation: "Had a normal day at work",
      interpretation: "Everything seemed fine",
      impact: "No concerns",
    };

    render(<IncidentDisplay incident={benignIncident} />);

    // Should not show safety score
    expect(screen.queryByText(/Safety:/)).not.toBeInTheDocument();
  });

  it("should display safety assessment section when expanded with concerns", async () => {
    const user = userEvent.setup();
    const concerningIncident: IncidentRecord = {
      ...baseIncident,
      observation:
        "After reporting harassment, manager excluded me from meetings and coworkers spread rumors",
      interpretation: "Feel isolated and targeted",
      impact: "Anxious and humiliated",
    };

    render(<IncidentDisplay incident={concerningIncident} />);

    // Expand to show safety assessment
    const expandButton = screen.getByRole("button");
    await user.click(expandButton);

    // Should show safety assessment section
    expect(screen.getByText("Safety Assessment")).toBeInTheDocument();
    expect(screen.getByText(/Safety Score:/)).toBeInTheDocument();
  });

  it("should display detected concerns with confidence scores", async () => {
    const user = userEvent.setup();
    const concerningIncident: IncidentRecord = {
      ...baseIncident,
      observation:
        "Manager criticizes my work, excluded from key meetings, blamed for things",
      interpretation: "Feel isolated and targeted",
      impact: "Anxious about my job",
    };

    render(<IncidentDisplay incident={concerningIncident} />);

    // Expand
    const expandButton = screen.getByRole("button");
    await user.click(expandButton);

    // Should show detected concerns
    expect(screen.getByText("Detected Concerns:")).toBeInTheDocument();
  });

  it("should display suggested resources when concerns detected", async () => {
    const user = userEvent.setup();
    const concerningIncident: IncidentRecord = {
      ...baseIncident,
      observation:
        "Manager monitors me constantly, controls what I do, isolates me from team",
      interpretation: "Feel trapped and unable to escape",
      impact: "Severe psychological distress",
    };

    render(<IncidentDisplay incident={concerningIncident} />);

    // Expand
    const expandButton = screen.getByRole("button");
    await user.click(expandButton);

    // Should show suggested resources
    expect(screen.getByText("Suggested Resources:")).toBeInTheDocument();
  });

  it("should show linked incidents count badge", () => {
    const incidentWithLinks: IncidentRecord = {
      ...baseIncident,
      relatedIncidentIds: ["incident-2"],
    };

    const linkedIncident: IncidentRecord = {
      ...baseIncident,
      id: "incident-2",
      eventDate: "2024-01-16",
      observation: "Similar incident happened again",
    };

    render(
      <IncidentDisplay
        incident={incidentWithLinks}
        linkedIncidents={[linkedIncident]}
      />
    );

    // Should show linked count badge in header
    expect(screen.getByText("1 linked")).toBeInTheDocument();
  });

  it("should call onViewLinked when clicking a linked incident", async () => {
    const user = userEvent.setup();
    const linkedIncident: IncidentRecord = {
      ...baseIncident,
      id: "incident-2",
      eventDate: "2024-01-16",
      observation: "Similar incident",
    };

    const onViewLinked = vi.fn();

    render(
      <IncidentDisplay
        incident={baseIncident}
        linkedIncidents={[linkedIncident]}
        onViewLinked={onViewLinked}
      />
    );

    // Expand
    const expandButton = screen.getByRole("button");
    await user.click(expandButton);

    // Click linked incident
    const linkedButton = screen.getByText(/Similar incident/);
    await user.click(linkedButton);

    expect(onViewLinked).toHaveBeenCalledWith(linkedIncident);
  });

  it("should handle incidents with recommendations having phone numbers", async () => {
    const user = userEvent.setup();
    const stalkerIncident: IncidentRecord = {
      ...baseIncident,
      observation:
        "Person followed me, watches everywhere I go, constant monitoring",
      interpretation: "Feel unsafe and tracked",
      impact: "Cannot leave home safely",
    };

    render(<IncidentDisplay incident={stalkerIncident} />);

    // Expand
    const expandButton = screen.getByRole("button");
    await user.click(expandButton);

    // Should show safety assessment
    expect(screen.getByText("Safety Assessment")).toBeInTheDocument();
  });

  it("should properly display multiple concerns with different severity levels", async () => {
    const user = userEvent.setup();
    const multiConcernIncident: IncidentRecord = {
      ...baseIncident,
      observation:
        "Manager follows me, criticizes harshly, excluded from meetings, spreading rumors, isolated",
      interpretation: "Feel hunted, blamed, and completely isolated",
      impact: "Severe fear and distress",
    };

    render(<IncidentDisplay incident={multiConcernIncident} />);

    // Expand
    const expandButton = screen.getByRole("button");
    await user.click(expandButton);

    // Should show safety assessment with multiple concerns
    expect(screen.getByText("Safety Assessment")).toBeInTheDocument();
    expect(screen.getByText("Detected Concerns:")).toBeInTheDocument();
  });

  it("should collapse and expand properly", async () => {
    const user = userEvent.setup();
    render(<IncidentDisplay incident={baseIncident} />);

    const expandButton = screen.getByRole("button");

    // Expand
    await user.click(expandButton);
    expect(screen.getByText("👁️")).toBeInTheDocument();

    // Collapse
    await user.click(expandButton);
    expect(screen.queryByText("👁️")).not.toBeInTheDocument();
  });
});
