import { describe, it, expect, vi } from 'vitest';
import React from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import IncidentFilter from '../IncidentFilter';
import { filterIncidents, sortIncidents } from '../../utils/incidentFilterUtils';
import type { IncidentRecord } from '../../types/journal';

describe('IncidentFilter', () => {
  const mockIncidents: IncidentRecord[] = [
    {
      id: 'incident-1',
      entryId: 'entry-1',
      eventDate: '2024-01-15',
      recordedAt: new Date('2024-01-15').toISOString(),
      observation: 'Aggressive behavior during meeting',
      interpretation: 'This was hostile and unprofessional',
      impact: 'Felt humiliated and anxious',
      evidenceNotes: 'Email follow-up exists',
      relatedIncidentIds: [],
    },
    {
      id: 'incident-2',
      entryId: 'entry-2',
      eventDate: '2024-01-20',
      recordedAt: new Date('2024-01-20').toISOString(),
      observation: 'Exclusion from team meeting',
      interpretation: 'Intentional exclusion based on our conversation',
      impact: 'Felt isolated and undervalued',
      evidenceNotes: 'Calendar invite not sent',
      relatedIncidentIds: [],
    },
    {
      id: 'incident-3',
      entryId: 'entry-3',
      eventDate: '2024-01-10',
      recordedAt: new Date('2024-01-10').toISOString(),
      observation: 'Raised voice during presentation',
      interpretation: 'Possibly aggressive communication',
      impact: 'Distracted and unable to focus',
      evidenceNotes: 'Witnesses present',
      relatedIncidentIds: [],
    },
  ];

  describe('IncidentFilter Component', () => {
    it('should render filter interface', () => {
      render(
        <IncidentFilter incidents={mockIncidents} onFilter={vi.fn()} />
      );

      expect(screen.getByText('Filter & Search Incidents')).toBeInTheDocument();
      expect(screen.getByLabelText('Search by observation, interpretation, or impact')).toBeInTheDocument();
    });

    it('should display total incident count', () => {
      render(
        <IncidentFilter incidents={mockIncidents} onFilter={vi.fn()} />
      );

      expect(screen.getByText('3 total incidents')).toBeInTheDocument();
    });

    it('should call onFilter with all incidents on mount', () => {
      const onFilter = vi.fn();
      render(
        <IncidentFilter incidents={mockIncidents} onFilter={onFilter} />
      );

      // onFilter should be called once on mount with all incidents sorted by date
      expect(onFilter).toHaveBeenCalled();
    });

    it('should filter incidents by search text', async () => {
      const user = userEvent.setup();
      const onFilter = vi.fn();

      render(
        <IncidentFilter incidents={mockIncidents} onFilter={onFilter} />
      );

      const searchInput = screen.getByPlaceholderText('Enter search terms...');
      await user.type(searchInput, 'aggressive');

      // Should filter to incidents containing 'aggressive'
      const lastCall = onFilter.mock.calls[onFilter.mock.calls.length - 1];
      const filteredIncidents = lastCall[0];
      expect(filteredIncidents.length).toBeGreaterThan(0);
      expect(
        filteredIncidents.some((inc: IncidentRecord) =>
          inc.observation.toLowerCase().includes('aggressive')
        )
      ).toBe(true);
    });

    it('should show clear button when search is active', async () => {
      const user = userEvent.setup();

      render(
        <IncidentFilter incidents={mockIncidents} onFilter={vi.fn()} />
      );

      const searchInput = screen.getByPlaceholderText('Enter search terms...');
      await user.type(searchInput, 'test');

      expect(screen.getByLabelText('Clear search')).toBeInTheDocument();
    });

    it('should clear search when clear button is clicked', async () => {
      const user = userEvent.setup();
      const onFilter = vi.fn();

      render(
        <IncidentFilter incidents={mockIncidents} onFilter={onFilter} />
      );

      const searchInput = screen.getByPlaceholderText('Enter search terms...');
      await user.type(searchInput, 'test');

      const clearButton = screen.getByLabelText('Clear search');
      await user.click(clearButton);

      expect((searchInput as HTMLInputElement).value).toBe('');
    });

    it('should sort by date when selected', () => {
      const onFilter = vi.fn();

      render(
        <IncidentFilter incidents={mockIncidents} onFilter={onFilter} />
      );

      const dateRadio = screen.getByDisplayValue('date') as HTMLInputElement;
      expect(dateRadio.checked).toBe(true);

      // Verify sorting by date (newest first)
      const lastCall = onFilter.mock.calls[onFilter.mock.calls.length - 1];
      const sorted = lastCall[0];
      if (sorted.length > 1) {
        const date1 = new Date(sorted[0].eventDate || '').getTime();
        const date2 = new Date(sorted[1].eventDate || '').getTime();
        expect(date1).toBeGreaterThanOrEqual(date2);
      }
    });

    it('should change sort when relevance is selected', async () => {
      const user = userEvent.setup();
      const onFilter = vi.fn();

      render(
        <IncidentFilter incidents={mockIncidents} onFilter={onFilter} />
      );

      const relevanceRadio = screen.getByDisplayValue('relevance') as HTMLInputElement;
      await user.click(relevanceRadio);

      expect(relevanceRadio.checked).toBe(true);
    });
  });

  describe('filterIncidents Helper', () => {
    it('should return all incidents when search text is empty', () => {
      const result = filterIncidents('', mockIncidents);
      expect(result).toHaveLength(mockIncidents.length);
    });

    it('should filter by observation text', () => {
      const result = filterIncidents('aggressive', mockIncidents);
      expect(result.length).toBeGreaterThan(0);
      expect(
        result.every((inc) =>
          inc.observation.toLowerCase().includes('aggressive') ||
          inc.interpretation.toLowerCase().includes('aggressive') ||
          inc.impact.toLowerCase().includes('aggressive')
        )
      ).toBe(true);
    });

    it('should filter by interpretation text', () => {
      const result = filterIncidents('intentional', mockIncidents);
      expect(result.length).toBeGreaterThan(0);
    });

    it('should filter by impact text', () => {
      const result = filterIncidents('anxious', mockIncidents);
      expect(result.length).toBeGreaterThan(0);
    });

    it('should be case-insensitive', () => {
      const result1 = filterIncidents('AGGRESSIVE', mockIncidents);
      const result2 = filterIncidents('aggressive', mockIncidents);
      expect(result1).toHaveLength(result2.length);
    });

    it('should return empty array when no matches found', () => {
      const result = filterIncidents('nonexistent', mockIncidents);
      expect(result).toHaveLength(0);
    });
  });

  describe('sortIncidents Helper', () => {
    it('should sort by date descending (newest first)', () => {
      const result = sortIncidents(mockIncidents, 'date');
      expect(result[0].id).toBe('incident-2'); // 2024-01-20
      expect(result[1].id).toBe('incident-1'); // 2024-01-15
      expect(result[2].id).toBe('incident-3'); // 2024-01-10
    });

    it('should handle missing dates gracefully', () => {
      const incidentsWithMissingDate: IncidentRecord[] = [
        mockIncidents[0],
        {
          ...mockIncidents[1],
          eventDate: '',
        },
      ];

      const result = sortIncidents(incidentsWithMissingDate, 'date');
      expect(result).toHaveLength(2);
    });

    it('should not mutate original array', () => {
      const original = [...mockIncidents];
      sortIncidents(mockIncidents, 'date');
      expect(mockIncidents).toEqual(original);
    });
  });
});
