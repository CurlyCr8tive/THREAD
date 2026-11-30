/**
 * Tests for PatternSupport model
 * 
 * This test file validates:
 * - Pattern suggestions require 2+ matching entries
 * - Keyword matching is case-insensitive and regex-based
 * - No perpetrators or coordination are auto-inferred
 * - Multiple patterns can appear simultaneously
 * - Matched phrases are correctly extracted
 */

import { describe, it, expect } from "vitest";
import { suggestPatterns } from '../model';
import type { JournalEntry } from '../../../types/journal';

function createEntry(id: string, text: string): JournalEntry {
  return {
    id,
    text,
    createdAt: new Date().toISOString(),
    relationshipTag: null,
    manualTags: [],
  };
}

describe('PatternSupport Model', () => {
  it('should have no suggestions with 0 entries', () => {
    const suggestions = suggestPatterns([]);
    expect(suggestions.length).toBe(0);
  });

  it('should require 2+ entries for suggestions', () => {
    const entries = [createEntry('e1', 'I had a conflict with my partner today.')];
    const suggestions = suggestPatterns(entries);
    expect(suggestions.length).toBe(0);
  });

  it('should detect work-interference pattern with 2+ entries', () => {
    const entries = [
      createEntry('e1', 'My presentation was interrupted by a colleague.'),
      createEntry('e2', 'Someone interfered with my project again.'),
    ];
    const suggestions = suggestPatterns(entries);
    const workPattern = suggestions.find(s => s.id === 'work-interference');
    expect(workPattern).toBeDefined();
    expect(workPattern?.entryIds.length).toBe(2);
  });

  it('should detect boundaries pattern with 2+ entries', () => {
    const entries = [
      createEntry('e1', 'I said no, but they pressured me anyway.'),
      createEntry('e2', 'They did not respect my boundaries.'),
    ];
    const suggestions = suggestPatterns(entries);
    const boundaryPattern = suggestions.find(s => s.id === 'boundaries');
    expect(boundaryPattern).toBeDefined();
  });

  it('should match keywords case-insensitively', () => {
    const entries = [
      createEntry('e1', 'INTERFERENCE with my work'),
      createEntry('e2', 'someone interfered'),
    ];
    const suggestions = suggestPatterns(entries);
    const workPattern = suggestions.find(s => s.id === 'work-interference');
    expect(workPattern).toBeDefined();
  });

  it('should detect unwanted-contact pattern', () => {
    const entries = [
      createEntry('e1', 'They followed me home and I felt unsafe.'),
      createEntry('e2', 'The stalking behavior continued.'),
    ];
    const suggestions = suggestPatterns(entries);
    const contactPattern = suggestions.find(s => s.id === 'unwanted-contact');
    expect(contactPattern).toBeDefined();
  });

  it('should detect exclusion pattern', () => {
    const entries = [
      createEntry('e1', 'I was excluded from the team meeting.'),
      createEntry('e2', 'They left me out of the planning again.'),
    ];
    const suggestions = suggestPatterns(entries);
    const exclusionPattern = suggestions.find(s => s.id === 'exclusion');
    expect(exclusionPattern).toBeDefined();
  });

  it('should detect privacy pattern', () => {
    const entries = [
      createEntry('e1', 'Someone accessed my private documents.'),
      createEntry('e2', 'They opened my personal folder without permission.'),
    ];
    const suggestions = suggestPatterns(entries);
    const privacyPattern = suggestions.find(s => s.id === 'privacy');
    expect(privacyPattern).toBeDefined();
  });

  it('should handle multiple patterns in same entries', () => {
    const entries = [
      createEntry('e1', 'My work was interfered with and I felt excluded.'),
      createEntry('e2', 'They did not respect my boundaries about my project.'),
    ];
    const suggestions = suggestPatterns(entries);
    expect(suggestions.length).toBeGreaterThanOrEqual(1);
  });

  it('should not create false patterns', () => {
    const entries = [
      createEntry('e1', 'I had lunch with a friend today.'),
      createEntry('e2', 'We talked about our weekend plans.'),
    ];
    const suggestions = suggestPatterns(entries);
    expect(suggestions.length).toBe(0);
  });

  it('should capture matched phrases', () => {
    const entries = [
      createEntry('e1', 'They interfered with my work.'),
      createEntry('e2', 'The interference continued.'),
    ];
    const suggestions = suggestPatterns(entries);
    const workPattern = suggestions.find(s => s.id === 'work-interference');
    expect(workPattern?.matchedPhrases.some(p => p.includes('interfer'))).toBe(true);
  });

  it('should not infer perpetrators', () => {
    const entries = [
      createEntry('e1', 'I experienced interference with my project.'),
      createEntry('e2', 'The interference affected my work.'),
    ];
    const suggestions = suggestPatterns(entries);
    const suggestion = suggestions[0];
    if (suggestion) {
      expect(suggestion.explanation).not.toContain('someone');
    }
  });

  it('should set status to "option-to-explore"', () => {
    const entries = [
      createEntry('e1', 'My work was interfered with.'),
      createEntry('e2', 'The interference continues.'),
    ];
    const suggestions = suggestPatterns(entries);
    suggestions.forEach(s => {
      expect(s.status).toBe('option-to-explore');
    });
  });

  it('should include correct entry IDs', () => {
    const e1 = createEntry('entry-123', 'My work was interfered with.');
    const e2 = createEntry('entry-456', 'The interference continues.');
    const entries = [e1, e2];
    const suggestions = suggestPatterns(entries);
    const workPattern = suggestions.find(s => s.id === 'work-interference');
    expect(workPattern?.entryIds).toContain('entry-123');
    expect(workPattern?.entryIds).toContain('entry-456');
  });

  it('should detect patterns with 3+ entries', () => {
    const entries = [
      createEntry('e1', 'Work interference happened.'),
      createEntry('e2', 'The interference continued.'),
      createEntry('e3', 'More interference today.'),
    ];
    const suggestions = suggestPatterns(entries);
    const workPattern = suggestions.find(s => s.id === 'work-interference');
    expect(workPattern?.entryIds.length).toBe(3);
  });

  it('should not infer coordination', () => {
    const entries = [
      createEntry('e1', 'I had boundary issues with one person.'),
      createEntry('e2', 'I had boundary issues with another person.'),
    ];
    const suggestions = suggestPatterns(entries);
    const suggestion = suggestions[0];
    if (suggestion) {
      expect(suggestion.explanation).not.toContain('coordin');
    }
  });

  it('should include actionable steps', () => {
    const entries = [
      createEntry('e1', 'I experienced harassment at work.'),
      createEntry('e2', 'The harassment continued yesterday.'),
    ];
    const suggestions = suggestPatterns(entries);
    suggestions.forEach(s => {
      expect(s.supportResources).toBeDefined();
      expect(s.supportResources.length).toBeGreaterThan(0);
    });
  });
});
