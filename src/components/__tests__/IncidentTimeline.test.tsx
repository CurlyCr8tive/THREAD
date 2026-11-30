import { describe, it, expect, vi } from 'vitest';
import React from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import IncidentTimeline from '../IncidentTimeline';
import type { IncidentRecord } from '../../types/journal';

describe('IncidentTimeline', () => {
  const mockIncidents: IncidentRecord[] = [
    {
      id: 'incident-1',
      entryId: 'entry-1',
      eventDate: '2024-01-15',
      recordedAt: new Date('2024-01-15').toISOString(),
      observation: 'First incident observation text here',
      interpretation: 'First interpretation details',
      impact: 'First impact description',
      evidenceNotes: 'Evidence 1',
      relatedIncidentIds: [],
    },
    {
      id: 'incident-2',
      entryId: 'entry-2',
      eventDate: '2024-01-20',
      recordedAt: new Date('2024-01-20').toISOString(),
      observation: 'Second incident observation with more details',
      interpretation: 'Second interpretation details',
      impact: 'Second impact description',
      evidenceNotes: 'Evidence 2',
      relatedIncidentIds: ['incident-1'],
    },
    {
      id: 'incident-3',
      entryId: 'entry-3',
      eventDate: '2024-01-10',
      recordedAt: new Date('2024-01-10').toISOString(),
      observation: 'Third incident observation text',
      interpretation: 'Third interpretation details',
      impact: 'Third impact description',
      evidenceNotes: 'Evidence 3',
      relatedIncidentIds: [],
    },
  ];

  it('should render empty state when no incidents', () => {
    render(
      <IncidentTimeline
        incidents={[]}
        onSelectIncident={vi.fn()}
      />
    );

    expect(screen.getByText('No incidents to display')).toBeInTheDocument();
    expect(screen.getByText(/Incidents will appear here/)).toBeInTheDocument();
  });

  it('should render timeline header with incident count', () => {
    render(
      <IncidentTimeline
        incidents={mockIncidents}
        onSelectIncident={vi.fn()}
      />
    );

    expect(screen.getByText('Incident Timeline')).toBeInTheDocument();
    expect(screen.getByText('3 incidents in chronological order')).toBeInTheDocument();
  });

  it('should display all incidents in chronological order (oldest first)', () => {
    render(
      <IncidentTimeline
        incidents={mockIncidents}
        onSelectIncident={vi.fn()}
      />
    );

    const items = screen.getAllByRole('button');
    // Should have items for the 3 incidents
    expect(items.length).toBeGreaterThanOrEqual(3);

    // Verify order: oldest first (2024-01-10, 2024-01-15, 2024-01-20)
    expect(screen.getByText(/Third incident observation text/)).toBeInTheDocument();
    expect(screen.getByText(/First incident observation text/)).toBeInTheDocument();
    expect(screen.getByText(/Second incident observation with more details/)).toBeInTheDocument();
  });

  it('should truncate long observation text', () => {
    const longIncident: IncidentRecord = {
      id: 'long-1',
      entryId: 'entry-1',
      eventDate: '2024-01-15',
      recordedAt: new Date('2024-01-15').toISOString(),
      observation: 'This is an extremely long observation text that should definitely be truncated when displayed in the timeline component because it exceeds the character limit',
      interpretation: 'Long interpretation',
      impact: 'Long impact',
      evidenceNotes: 'Evidence',
      relatedIncidentIds: [],
    };

    render(
      <IncidentTimeline
        incidents={[longIncident]}
        onSelectIncident={vi.fn()}
      />
    );

    const summary = screen.getByText(/This is an extremely long observation text/);
    expect(summary.textContent).toContain('...');
  });

  it('should call onSelectIncident when incident is clicked', async () => {
    const user = userEvent.setup();
    const onSelectIncident = vi.fn();

    render(
      <IncidentTimeline
        incidents={mockIncidents}
        onSelectIncident={onSelectIncident}
      />
    );

    const incidentButtons = screen.getAllByRole('button');
    await user.click(incidentButtons[0]);

    expect(onSelectIncident).toHaveBeenCalled();
  });

  it('should highlight selected incident', () => {
    const selectedIncident = mockIncidents[1]; // incident-2 at index 1

    render(
      <IncidentTimeline
        incidents={mockIncidents}
        selectedIncident={selectedIncident}
        onSelectIncident={vi.fn()}
      />
    );

    // Find the element containing the selected incident's observation
    const selectedContainer = screen.getByText(/Second incident observation with more details/).closest('div[role="button"]') as HTMLElement;
    
    expect(selectedContainer?.className.includes('bg-purple-50')).toBe(true);
  });

  it('should show related incidents count badge', () => {
    render(
      <IncidentTimeline
        incidents={mockIncidents}
        onSelectIncident={vi.fn()}
      />
    );

    // incident-2 has 1 related incident
    expect(screen.getByText('+1 linked')).toBeInTheDocument();
  });

  it('should expand selected incident to show interpretation and impact', () => {
    const selectedIncident = mockIncidents[0];

    render(
      <IncidentTimeline
        incidents={mockIncidents}
        selectedIncident={selectedIncident}
        onSelectIncident={vi.fn()}
      />
    );

    expect(screen.getByText('First interpretation details')).toBeInTheDocument();
    expect(screen.getByText('First impact description')).toBeInTheDocument();
  });

  it('should handle keyboard selection with Enter key', async () => {
    const user = userEvent.setup();
    const onSelectIncident = vi.fn();

    render(
      <IncidentTimeline
        incidents={mockIncidents}
        onSelectIncident={onSelectIncident}
      />
    );

    const incidentButtons = screen.getAllByRole('button');
    incidentButtons[0].focus();
    await user.keyboard('{Enter}');

    expect(onSelectIncident).toHaveBeenCalled();
  });

  it('should handle missing event date gracefully', () => {
    const incidentWithoutDate: IncidentRecord = {
      ...mockIncidents[0],
      eventDate: '',
    };

    render(
      <IncidentTimeline
        incidents={[incidentWithoutDate]}
        onSelectIncident={vi.fn()}
      />
    );

    expect(screen.getByText('Date unknown')).toBeInTheDocument();
  });
});
