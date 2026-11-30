import { describe, it, expect, vi } from 'vitest';
import React from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import EntryDetailModal from '../EntryDetailModal';
import type { JournalEntry } from '../../types/journal';

describe('EntryDetailModal', () => {
  const mockEntry: JournalEntry = {
    id: 'entry-1',
    text: 'This is a test entry about a difficult situation.',
    createdAt: '2024-01-15T10:30:00Z',
    relationshipTag: 'work',
    manualTags: [1, 2],
  };

  it('should not render when entry is null', () => {
    const { container } = render(
      <EntryDetailModal
        entry={null}
        incidents={[]}
        onClose={vi.fn()}
      />
    );
    expect(container.firstChild).toBeNull();
  });

  it('should render entry details when entry is provided', () => {
    render(
      <EntryDetailModal
        entry={mockEntry}
        incidents={[]}
        onClose={vi.fn()}
      />
    );

    expect(screen.getByText('Entry Details')).toBeInTheDocument();
    expect(screen.getByText('This is a test entry about a difficult situation.')).toBeInTheDocument();
    expect(screen.getByText('work')).toBeInTheDocument();
  });

  it('should display entry date in readable format', () => {
    render(
      <EntryDetailModal
        entry={mockEntry}
        incidents={[]}
        onClose={vi.fn()}
      />
    );

    expect(screen.getByText(/2024/)).toBeInTheDocument();
  });

  it('should display relationship tag', () => {
    render(
      <EntryDetailModal
        entry={mockEntry}
        incidents={[]}
        onClose={vi.fn()}
      />
    );

    expect(screen.getByText('work')).toBeInTheDocument();
  });

  it('should show empty state when no incidents are linked', () => {
    render(
      <EntryDetailModal
        entry={mockEntry}
        incidents={[]}
        onClose={vi.fn()}
      />
    );

    expect(screen.getByText('No incidents linked to this entry yet.')).toBeInTheDocument();
  });

  it('should call onClose when close button is clicked', async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();

    const { container } = render(
      <EntryDetailModal
        entry={mockEntry}
        incidents={[]}
        onClose={onClose}
      />
    );

    const closeButton = container.querySelector('[aria-label="Close modal"]');
    expect(closeButton).toBeInTheDocument();

    await user.click(closeButton!);
    expect(onClose).toHaveBeenCalledOnce();
  });

  it('should call onClose when close footer button is clicked', async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();

    const { container } = render(
      <EntryDetailModal
        entry={mockEntry}
        incidents={[]}
        onClose={onClose}
      />
    );

    const buttons = container.querySelectorAll('button');
    const closeButton = Array.from(buttons).find(
      (btn) => btn.textContent?.trim() === 'Close' && btn.className.includes('bg-gray-200')
    );
    expect(closeButton).toBeInTheDocument();

    await user.click(closeButton!);
    expect(onClose).toHaveBeenCalledOnce();
  });

  it('should handle entry without relationship tag', () => {
    const entryWithoutTag = { ...mockEntry, relationshipTag: null };

    render(
      <EntryDetailModal
        entry={entryWithoutTag}
        incidents={[]}
        onClose={vi.fn()}
      />
    );

    expect(screen.getByText('Entry Details')).toBeInTheDocument();
    expect(screen.queryByText('Relationship Tag')).not.toBeInTheDocument();
  });

  it('should handle entry without manual tags', () => {
    const entryWithoutTags = { ...mockEntry, manualTags: [] };

    render(
      <EntryDetailModal
        entry={entryWithoutTags}
        incidents={[]}
        onClose={vi.fn()}
      />
    );

    expect(screen.getByText('Entry Details')).toBeInTheDocument();
    expect(screen.queryByText('Tags')).not.toBeInTheDocument();
  });
});
