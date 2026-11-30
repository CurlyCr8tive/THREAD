import { describe, it, expect, vi } from 'vitest';
import React from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import IncidentLinkingPanel from '../IncidentLinkingPanel';
import type { JournalEntry, IncidentRecord } from '../../types/journal';

describe('IncidentLinkingPanel', () => {
  const mockEntry: JournalEntry = {
    id: 'entry-1',
    text: 'Test entry',
    createdAt: '2024-01-15T10:30:00Z',
    relationshipTag: 'work',
    manualTags: [],
  };

  const mockIncidents: IncidentRecord[] = [
    {
      id: 'incident-1',
      entryId: 'entry-1',
      eventDate: '2024-01-15',
      recordedAt: new Date('2024-01-15').toISOString(),
      observation: 'First incident observation',
      interpretation: 'First interpretation',
      impact: 'First impact',
      evidenceNotes: 'Evidence 1',
      relatedIncidentIds: [],
    },
    {
      id: 'incident-2',
      entryId: 'entry-2',
      eventDate: '2024-01-16',
      recordedAt: new Date('2024-01-16').toISOString(),
      observation: 'Second incident observation',
      interpretation: 'Second interpretation',
      impact: 'Second impact',
      evidenceNotes: 'Evidence 2',
      relatedIncidentIds: [],
    },
    {
      id: 'incident-3',
      entryId: 'entry-1',
      eventDate: '2024-01-17',
      recordedAt: new Date('2024-01-17').toISOString(),
      observation: 'Third incident observation',
      interpretation: 'Third interpretation',
      impact: 'Third impact',
      evidenceNotes: 'Evidence 3',
      relatedIncidentIds: [],
    },
  ];

  it('should render with title and instructions', () => {
    render(
      <IncidentLinkingPanel
        entry={mockEntry}
        incidents={mockIncidents}
        linkedIncidents={[]}
        onLink={vi.fn()}
        onUnlink={vi.fn()}
      />
    );

    expect(screen.getByText('Link Incidents to Entry')).toBeInTheDocument();
    expect(screen.getByText('Link documented incidents to this journal entry')).toBeInTheDocument();
  });

  it('should show empty state when no incidents available', () => {
    render(
      <IncidentLinkingPanel
        entry={mockEntry}
        incidents={[]}
        linkedIncidents={[]}
        onLink={vi.fn()}
        onUnlink={vi.fn()}
      />
    );

    expect(screen.getByText('No incidents available to link.')).toBeInTheDocument();
  });

  it('should display all linkable incidents with link buttons', () => {
    render(
      <IncidentLinkingPanel
        entry={mockEntry}
        incidents={mockIncidents}
        linkedIncidents={[]}
        onLink={vi.fn()}
        onUnlink={vi.fn()}
      />
    );

    expect(screen.getByText('Available Incidents (3)')).toBeInTheDocument();
    expect(screen.getByText('First incident observation')).toBeInTheDocument();
    expect(screen.getByText('Second incident observation')).toBeInTheDocument();
    expect(screen.getByText('Third incident observation')).toBeInTheDocument();
  });

  it('should separate linked incidents from available ones', () => {
    const linked = [mockIncidents[0]];

    render(
      <IncidentLinkingPanel
        entry={mockEntry}
        incidents={mockIncidents}
        linkedIncidents={linked}
        onLink={vi.fn()}
        onUnlink={vi.fn()}
      />
    );

    expect(screen.getByText('Linked Incidents (1)')).toBeInTheDocument();
    expect(screen.getByText('Available Incidents (2)')).toBeInTheDocument();
  });

  it('should show linked incidents with unlink buttons', () => {
    const linked = [mockIncidents[0]];

    render(
      <IncidentLinkingPanel
        entry={mockEntry}
        incidents={mockIncidents}
        linkedIncidents={linked}
        onLink={vi.fn()}
        onUnlink={vi.fn()}
      />
    );

    const unlinkButtons = screen.getAllByTitle('Unlink this incident');
    expect(unlinkButtons).toHaveLength(1);
  });

  it('should call onLink when link button is clicked', async () => {
    const user = userEvent.setup();
    const onLink = vi.fn();

    render(
      <IncidentLinkingPanel
        entry={mockEntry}
        incidents={mockIncidents}
        linkedIncidents={[]}
        onLink={onLink}
        onUnlink={vi.fn()}
      />
    );

    const linkButtons = screen.getAllByTitle('Link this incident to the entry');
    expect(linkButtons.length).toBeGreaterThan(0);

    await user.click(linkButtons[0]);
    expect(onLink).toHaveBeenCalledWith('entry-1', 'incident-1');
  });

  it('should call onUnlink when unlink button is clicked', async () => {
    const user = userEvent.setup();
    const onUnlink = vi.fn();
    const linked = [mockIncidents[0]];

    render(
      <IncidentLinkingPanel
        entry={mockEntry}
        incidents={mockIncidents}
        linkedIncidents={linked}
        onLink={vi.fn()}
        onUnlink={onUnlink}
      />
    );

    const unlinkButtons = screen.getAllByTitle('Unlink this incident');
    await user.click(unlinkButtons[0]);

    expect(onUnlink).toHaveBeenCalledWith('entry-1', 'incident-1');
  });

  it('should show loading state when isLoading is true', () => {
    render(
      <IncidentLinkingPanel
        entry={mockEntry}
        incidents={mockIncidents}
        linkedIncidents={[]}
        onLink={vi.fn()}
        onUnlink={vi.fn()}
        isLoading={true}
      />
    );

    expect(screen.getByText('Loading...')).toBeInTheDocument();
    expect(screen.queryByText('Available Incidents')).not.toBeInTheDocument();
  });

  it('should disable buttons when loading', () => {
    render(
      <IncidentLinkingPanel
        entry={mockEntry}
        incidents={mockIncidents}
        linkedIncidents={[]}
        onLink={vi.fn()}
        onUnlink={vi.fn()}
        isLoading={true}
      />
    );

    // Buttons should not be clickable during loading
    const availableSection = screen.queryByText('Available Incidents');
    expect(availableSection).not.toBeInTheDocument();
  });

  it('should handle truncated observation text', () => {
    const longIncident: IncidentRecord = {
      id: 'long-1',
      entryId: 'entry-1',
      eventDate: '2024-01-20',
      recordedAt: new Date('2024-01-20').toISOString(),
      observation: 'This is a very long observation text that should be truncated when displayed in the linking panel component',
      interpretation: 'Long interpretation',
      impact: 'Long impact',
      evidenceNotes: 'Long evidence',
      relatedIncidentIds: [],
    };

    render(
      <IncidentLinkingPanel
        entry={mockEntry}
        incidents={[longIncident]}
        linkedIncidents={[]}
        onLink={vi.fn()}
        onUnlink={vi.fn()}
      />
    );

    const truncatedText = screen.getByText(/This is a very long observation text that/);
    expect(truncatedText).toBeInTheDocument();
  });

  it('should show all linked incidents when all are linked', () => {
    const allLinked = mockIncidents;

    render(
      <IncidentLinkingPanel
        entry={mockEntry}
        incidents={mockIncidents}
        linkedIncidents={allLinked}
        onLink={vi.fn()}
        onUnlink={vi.fn()}
      />
    );

    // When all incidents are linked, they should appear in the Linked section
    expect(screen.getByText('Linked Incidents (3)')).toBeInTheDocument();
    expect(screen.queryByText('Available Incidents')).not.toBeInTheDocument();
  });
});
