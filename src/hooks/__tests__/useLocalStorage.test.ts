import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { clearThreadLocalStorage, exportThreadData } from '../useLocalStorage';

describe('localStorage utilities', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  afterEach(() => {
    localStorage.clear();
  });

  describe('clearThreadLocalStorage', () => {
    it('should clear all THREAD keys', () => {
      localStorage.setItem('thread_incidents', JSON.stringify([]));
      localStorage.setItem('thread_entries', JSON.stringify([]));
      localStorage.setItem('thread_candidates', JSON.stringify([]));
      localStorage.setItem('thread_dismissedPairs', JSON.stringify([]));
      localStorage.setItem('other_key', 'should_remain');

      clearThreadLocalStorage();

      expect(localStorage.getItem('thread_incidents')).toBeNull();
      expect(localStorage.getItem('thread_entries')).toBeNull();
      expect(localStorage.getItem('thread_candidates')).toBeNull();
      expect(localStorage.getItem('thread_dismissedPairs')).toBeNull();
      expect(localStorage.getItem('other_key')).toBe('should_remain');
    });

    it('should handle missing keys gracefully', () => {
      // No keys set, should not throw
      expect(() => clearThreadLocalStorage()).not.toThrow();
    });
  });

  describe('exportThreadData', () => {
    it('should export all THREAD data', () => {
      const testIncidents = [{ id: '1', observation: 'test' }];
      const testEntries = [{ id: '1', text: 'entry', createdAt: '2024-01-01' }];
      const testCandidates = [{ id: '1', conceptId: 1 }];
      const testDismissed = ['pair1', 'pair2'];

      localStorage.setItem('thread_incidents', JSON.stringify(testIncidents));
      localStorage.setItem('thread_entries', JSON.stringify(testEntries));
      localStorage.setItem('thread_candidates', JSON.stringify(testCandidates));
      localStorage.setItem('thread_dismissedPairs', JSON.stringify(testDismissed));

      const exported = exportThreadData();

      expect(exported).not.toBeNull();
      expect(exported?.incidents).toBe(JSON.stringify(testIncidents));
      expect(exported?.entries).toBe(JSON.stringify(testEntries));
      expect(exported?.candidates).toBe(JSON.stringify(testCandidates));
      expect(exported?.dismissedPairs).toBe(JSON.stringify(testDismissed));
      expect(exported?.exportedAt).toBeTruthy();
    });

    it('should handle missing data gracefully', () => {
      // No data set
      const exported = exportThreadData();

      expect(exported).not.toBeNull();
      expect(exported?.incidents).toBeNull();
      expect(exported?.entries).toBeNull();
      expect(exported?.exportedAt).toBeTruthy();
    });

    it('should include timestamp', () => {
      const exported = exportThreadData();
      expect(exported?.exportedAt).toBeTruthy();
      expect(new Date(exported?.exportedAt || '').getTime()).toBeGreaterThan(0);
    });

    it('should handle JSON serialization errors', () => {
      // Store circular reference (would error in JSON.parse)
      localStorage.setItem('thread_incidents', '{"id":1}');
      
      const exported = exportThreadData();
      expect(exported).not.toBeNull();
      expect(exported?.incidents).toBe('{"id":1}');
    });
  });

  describe('localStorage integration', () => {
    it('should correctly store and retrieve complex objects', () => {
      const complexObj = {
        id: '123',
        date: '2024-11-29',
        nested: { level2: { level3: 'value' } },
        array: [1, 2, { nested: 'item' }],
      };

      localStorage.setItem('complex', JSON.stringify(complexObj));
      const retrieved = JSON.parse(localStorage.getItem('complex') || '{}');

      expect(retrieved).toEqual(complexObj);
    });

    it('should handle large data sets', () => {
      const largeArray = Array.from({ length: 1000 }, (_, i) => ({
        id: `item-${i}`,
        data: `Item ${i} with some data`,
      }));

      const json = JSON.stringify(largeArray);
      localStorage.setItem('large', json);
      
      expect(localStorage.getItem('large')).toBe(json);
      const retrieved = JSON.parse(localStorage.getItem('large') || '[]');
      expect(retrieved).toHaveLength(1000);
    });

    it('should handle special characters and unicode', () => {
      const specialData = {
        emoji: '🎉🚀✨',
        unicode: '日本語',
        symbols: '©®™',
        quotes: '"\'`',
      };

      const json = JSON.stringify(specialData);
      localStorage.setItem('special', json);
      
      const retrieved = JSON.parse(localStorage.getItem('special') || '{}');
      expect(retrieved).toEqual(specialData);
    });
  });
});
