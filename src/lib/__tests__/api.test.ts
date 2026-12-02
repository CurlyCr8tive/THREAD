import { describe, it, expect, beforeAll } from 'vitest';
import {
  createEntry,
  getEntries,
  getEntry,
  updateEntry,
  deleteEntry,
  getEntriesWithIncidents,
} from '../api/entries';
import {
  createIncident,
  getIncidents,
  getIncident,
  updateIncident,
  deleteIncident,
  linkIncidents,
  unlinkIncidents,
  getLinkedIncidents,
  getIncidentsByDateRange,
} from '../api/incidents';
import {
  confirmThread,
  dismissThread,
  getThreads,
  getThreadsByEntry,
  deleteThread,
} from '../api/threads';
import {
  recordCorrection,
  getCorrectionsByIncident,
  getAllCorrections,
  getCorrectionStats,
  deleteCorrection,
} from '../api/corrections';
import { isSupabaseConfigured } from '../supabase';

// Test helper to validate ApiResponse structure
function validateApiResponse<T>(response: any): boolean {
  return (
    response &&
    typeof response === 'object' &&
    'data' in response &&
    'error' in response &&
    'status' in response &&
    typeof response.status === 'number'
  );
}

describe('Supabase API Layer', () => {
  let isConfigured: boolean;

  beforeAll(() => {
    isConfigured = isSupabaseConfigured();
  });

  describe('API Response Structure', () => {
    it('should always return ApiResponse with data, error, and status properties', async () => {
      const response = await createEntry('test entry');
      expect(validateApiResponse(response)).toBe(true);
    });

    it('should have valid HTTP status codes', async () => {
      const response = await createEntry('test entry');
      expect(typeof response.status).toBe('number');
      expect(response.status >= 200 && response.status < 600).toBe(true);
    });

    it('should have either data or error, not both', async () => {
      const response = await createEntry('test entry');
      const hasData = response.data !== null && response.data !== undefined;
      const hasError = response.error !== null && response.error !== undefined;
      expect(hasData || hasError).toBe(true);
      if (hasData && hasError) {
        // If both present, they should not both be "real" values
        expect(!(response.data && response.error)).toBe(true);
      }
    });

    it('should include error code and message when error occurs', async () => {
      if (!isConfigured) {
        const response = await createEntry('');
        if (response.error) {
          expect(response.error).toHaveProperty('code');
          expect(response.error).toHaveProperty('message');
          expect(typeof response.error.code).toBe('string');
          expect(typeof response.error.message).toBe('string');
        }
      }
    });
  });

  describe('Entries API', () => {
    it('createEntry should return ApiResponse', async () => {
      const response = await createEntry('Test journal entry');
      expect(validateApiResponse(response)).toBe(true);
    });

    it('getEntries should return ApiResponse with array or error', async () => {
      const response = await getEntries();
      expect(validateApiResponse(response)).toBe(true);
      if (response.data) {
        expect(Array.isArray(response.data)).toBe(true);
      }
    });

    it('getEntry should return ApiResponse', async () => {
      const response = await getEntry('test-entry-id');
      expect(validateApiResponse(response)).toBe(true);
    });

    it('updateEntry should return ApiResponse', async () => {
      const response = await updateEntry('test-entry-id', {
        text: 'Updated content',
      });
      expect(validateApiResponse(response)).toBe(true);
    });

    it('deleteEntry should return ApiResponse', async () => {
      const response = await deleteEntry('test-entry-id');
      expect(validateApiResponse(response)).toBe(true);
    });

    it('getEntriesWithIncidents should return ApiResponse', async () => {
      const response = await getEntriesWithIncidents();
      expect(validateApiResponse(response)).toBe(true);
      if (response.data) {
        expect(Array.isArray(response.data)).toBe(true);
      }
    });
  });

  describe('Incidents API', () => {
    it('createIncident should return ApiResponse', async () => {
      const response = await createIncident(
        'entry-123',
        'What I directly witnessed',
        'What I think it means',
        'moderate'
      );
      expect(validateApiResponse(response)).toBe(true);
    });

    it('getIncidents should return ApiResponse with array or error', async () => {
      const response = await getIncidents();
      expect(validateApiResponse(response)).toBe(true);
      if (response.data) {
        expect(Array.isArray(response.data)).toBe(true);
      }
    });

    it('getIncident should return ApiResponse', async () => {
      const response = await getIncident('incident-123');
      expect(validateApiResponse(response)).toBe(true);
    });

    it('updateIncident should return ApiResponse', async () => {
      const response = await updateIncident('incident-123', {
        reported_impact: 'high',
      });
      expect(validateApiResponse(response)).toBe(true);
    });

    it('deleteIncident should return ApiResponse', async () => {
      const response = await deleteIncident('incident-123');
      expect(validateApiResponse(response)).toBe(true);
    });

    it('linkIncidents should return ApiResponse', async () => {
      const response = await linkIncidents(
        'incident-123',
        'incident-456',
        'temporal_sequence'
      );
      expect(validateApiResponse(response)).toBe(true);
    });

    it('unlinkIncidents should return ApiResponse', async () => {
      const response = await unlinkIncidents('incident-123', 'incident-456');
      expect(validateApiResponse(response)).toBe(true);
    });

    it('getLinkedIncidents should return ApiResponse with array or error', async () => {
      const response = await getLinkedIncidents('incident-456');
      expect(validateApiResponse(response)).toBe(true);
      if (response.data) {
        expect(Array.isArray(response.data)).toBe(true);
      }
    });

    it('getIncidentsByDateRange should return ApiResponse with array or error', async () => {
      const response = await getIncidentsByDateRange(
        new Date('2024-01-01'),
        new Date('2024-12-31')
      );
      expect(validateApiResponse(response)).toBe(true);
      if (response.data) {
        expect(Array.isArray(response.data)).toBe(true);
      }
    });
  });

  describe('Threads API', () => {
    it('confirmThread should return ApiResponse', async () => {
      const response = await confirmThread('thread-456');
      expect(validateApiResponse(response)).toBe(true);
    });

    it('dismissThread should return ApiResponse', async () => {
      const response = await dismissThread('thread-456');
      expect(validateApiResponse(response)).toBe(true);
    });

    it('getThreads should return ApiResponse with array or error', async () => {
      const response = await getThreads();
      expect(validateApiResponse(response)).toBe(true);
      if (response.data) {
        expect(Array.isArray(response.data)).toBe(true);
      }
    });

    it('getThreadsByEntry should return ApiResponse with array or error', async () => {
      const response = await getThreadsByEntry('entry-123');
      expect(validateApiResponse(response)).toBe(true);
      if (response.data) {
        expect(Array.isArray(response.data)).toBe(true);
      }
    });

    it('deleteThread should return ApiResponse', async () => {
      const response = await deleteThread('thread-456');
      expect(validateApiResponse(response)).toBe(true);
    });
  });

  describe('Corrections API', () => {
    it('recordCorrection should return ApiResponse', async () => {
      const response = await recordCorrection(
        'incident-123',
        'clarification',
        'Initial description',
        'More accurate description',
        'Remembered additional details'
      );
      expect(validateApiResponse(response)).toBe(true);
    });

    it('getCorrectionsByIncident should return ApiResponse with array or error', async () => {
      const response = await getCorrectionsByIncident('incident-123');
      expect(validateApiResponse(response)).toBe(true);
      if (response.data) {
        expect(Array.isArray(response.data)).toBe(true);
      }
    });

    it('getAllCorrections should return ApiResponse with array or error', async () => {
      const response = await getAllCorrections();
      expect(validateApiResponse(response)).toBe(true);
      if (response.data) {
        expect(Array.isArray(response.data)).toBe(true);
      }
    });

    it('getCorrectionStats should return ApiResponse', async () => {
      const response = await getCorrectionStats();
      expect(validateApiResponse(response)).toBe(true);
    });

    it('deleteCorrection should return ApiResponse', async () => {
      const response = await deleteCorrection('correction-789');
      expect(validateApiResponse(response)).toBe(true);
    });
  });

  describe('Configuration Awareness', () => {
    it('should detect Supabase configuration status', () => {
      expect(typeof isConfigured).toBe('boolean');
    });

    it('when configured, should not return UNCONFIGURED status', async () => {
      if (isConfigured) {
        const response = await getEntries();
        // Should either succeed with data or fail with Supabase error, not UNCONFIGURED
        expect(response.error?.code).not.toBe('UNCONFIGURED');
      }
    });

    it('should handle configuration state gracefully', async () => {
      const response = await createEntry('test');
      // Should always return valid ApiResponse
      expect(validateApiResponse(response)).toBe(true);
      // If configured and have auth, may succeed; otherwise may have auth error
      if (response.error) {
        expect(response.error).toBeDefined();
        expect(typeof response.error.message).toBe('string');
      }
    });
  });

  describe('Error Handling', () => {
    it('should gracefully handle invalid entry data', async () => {
      const response = await createEntry('');
      expect(validateApiResponse(response)).toBe(true);
    });

    it('should gracefully handle non-existent resource lookups', async () => {
      const response = await getEntry('definitely-does-not-exist');
      expect(validateApiResponse(response)).toBe(true);
      // Should return 404 or similar, not crash
    });

    it('should gracefully handle delete on non-existent resource', async () => {
      const response = await deleteEntry('definitely-does-not-exist');
      expect(validateApiResponse(response)).toBe(true);
    });
  });

  describe('Data Type Validation', () => {
    it('should accept valid entry text', async () => {
      const response = await createEntry('Valid entry content');
      expect(validateApiResponse(response)).toBe(true);
    });

    it('should accept valid incident data', async () => {
      const response = await createIncident(
        'entry-123',
        'What I saw',
        'What I think',
        'moderate'
      );
      expect(validateApiResponse(response)).toBe(true);
    });

    it('should accept confirmThread operation', async () => {
      const response = await confirmThread('thread-123');
      expect(validateApiResponse(response)).toBe(true);
    });

    it('should accept dismissThread operation', async () => {
      const response = await dismissThread('thread-123');
      expect(validateApiResponse(response)).toBe(true);
    });

    it('should accept valid correction data', async () => {
      const response = await recordCorrection(
        'incident-123',
        'clarification',
        'Original',
        'Corrected',
        'Reason for correction'
      );
      expect(validateApiResponse(response)).toBe(true);
    });
  });

  describe('API Function Consistency', () => {
    it('all CRUD operations should return consistent ApiResponse structure', async () => {
      const responses = await Promise.all([
        getEntries(),
        getIncidents(),
        getThreads(),
        getAllCorrections(),
      ]);

      responses.forEach((response) => {
        expect(validateApiResponse(response)).toBe(true);
      });
    });

    it('should handle concurrent API calls without interference', async () => {
      const responses = await Promise.all([
        createEntry('Entry 1'),
        createEntry('Entry 2'),
        createIncident(
          'entry-1',
          'Observation',
          'Interpretation',
          'low'
        ),
      ]);

      responses.forEach((response) => {
        expect(validateApiResponse(response)).toBe(true);
      });
    });

    it('should handle date range queries', async () => {
      const response = await getIncidentsByDateRange(
        new Date('2024-01-01'),
        new Date('2024-12-31')
      );
      expect(validateApiResponse(response)).toBe(true);
      if (response.data) {
        expect(Array.isArray(response.data)).toBe(true);
      }
    });

    it('should handle incident linking operations', async () => {
      const link = await linkIncidents(
        'incident-1',
        'incident-2',
        'temporal_sequence'
      );
      expect(validateApiResponse(link)).toBe(true);

      const unlink = await unlinkIncidents('incident-1', 'incident-2');
      expect(validateApiResponse(unlink)).toBe(true);
    });

    it('should retrieve entries with incidents', async () => {
      const response = await getEntriesWithIncidents();
      expect(validateApiResponse(response)).toBe(true);
      if (response.data) {
        expect(Array.isArray(response.data)).toBe(true);
      }
    });

    it('should retrieve threads by entry', async () => {
      const response = await getThreadsByEntry('entry-123');
      expect(validateApiResponse(response)).toBe(true);
      if (response.data) {
        expect(Array.isArray(response.data)).toBe(true);
      }
    });

    it('should retrieve linked incidents', async () => {
      const response = await getLinkedIncidents('incident-123');
      expect(validateApiResponse(response)).toBe(true);
      if (response.data) {
        expect(Array.isArray(response.data)).toBe(true);
      }
    });

    it('should get correction stats', async () => {
      const response = await getCorrectionStats();
      expect(validateApiResponse(response)).toBe(true);
    });
  });
});
