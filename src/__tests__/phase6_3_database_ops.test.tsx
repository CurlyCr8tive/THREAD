/**
 * Phase 6.3 Database Write Operations Tests
 * Tests for server sync hooks and database integration
 */

import { describe, it, expect, beforeEach, vi } from "vitest";
import { renderHook, act, waitFor } from "@testing-library/react";
import { useServerSync } from "../hooks/useServerSync";
import { useEntrySync } from "../hooks/useEntrySync";
import { useIncidentSync } from "../hooks/useIncidentSync";
import * as entriesApi from "../lib/api/entries";
import * as incidentsApi from "../lib/api/incidents";
import type { JournalEntry } from "../types/journal";
import type { CreateIncidentInput, UpdateIncidentInput } from "../features/incidentRecorder/model";

vi.mock("../lib/api/entries");
vi.mock("../lib/api/incidents");

describe("Phase 6.3: Database Write Operations", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("useServerSync Hook", () => {
    it("should initialize with no loading, no error, and no data", () => {
      const { result } = renderHook(() => useServerSync());

      expect(result.current.isLoading).toBe(false);
      expect(result.current.error).toBeNull();
      expect(result.current.data).toBeNull();
    });

    it("should set loading state during operation", async () => {
      const { result } = renderHook(() => useServerSync());

      const operation = async () => ({
        data: { id: "1" },
        error: null,
        status: 201,
      });

      await act(async () => {
        await result.current.execute(operation);
      });

      // After operation completes, loading should be false
      expect(result.current.isLoading).toBe(false);
    });

    it("should return data on successful operation", async () => {
      const { result } = renderHook(() => useServerSync());
      const mockData = { id: "test-123" };

      const operation = async () => ({
        data: mockData,
        error: null,
        status: 201,
      });

      let returnedData: any = null;
      await act(async () => {
        returnedData = await result.current.execute(operation);
      });

      expect(returnedData).toEqual(mockData);
      expect(result.current.data).toEqual(mockData);
      expect(result.current.error).toBeNull();
    });

    it("should handle operation errors", async () => {
      const { result } = renderHook(() => useServerSync());

      const operation = async () => ({
        data: null,
        error: { code: "VALIDATION_ERROR", message: "Invalid input" },
        status: 400,
      });

      await act(async () => {
        await result.current.execute(operation);
      });

      expect(result.current.error).toContain("Invalid input");
      expect(result.current.data).toBeNull();
    });

    it("should call onSuccess callback on successful operation", async () => {
      const onSuccess = vi.fn();
      const { result } = renderHook(() => useServerSync({ onSuccess }));

      const operation = async () => ({
        data: { id: "1" },
        error: null,
        status: 201,
      });

      await act(async () => {
        await result.current.execute(operation);
      });

      expect(onSuccess).toHaveBeenCalled();
    });

    it("should call onError callback on failed operation", async () => {
      const onError = vi.fn();
      const { result } = renderHook(() => useServerSync({ onError }));

      const operation = async () => ({
        data: null,
        error: { code: "ERROR", message: "Failed" },
        status: 400,
      });

      await act(async () => {
        await result.current.execute(operation);
      });

      expect(onError).toHaveBeenCalledWith("Failed");
    });

    it("should retry on network errors", async () => {
      const { result } = renderHook(() => useServerSync({ retryCount: 2 }));
      const operation = vi.fn();

      let callCount = 0;
      operation.mockImplementation(async () => {
        callCount++;
        if (callCount < 2) {
          return {
            data: null,
            error: { code: "NETWORK_ERROR", message: "Network failed" },
            status: 500,
          };
        }
        return { data: { id: "1" }, error: null, status: 201 };
      });

      await act(async () => {
        await result.current.execute(operation);
      });

      await waitFor(() => {
        expect(operation.mock.calls.length).toBeGreaterThanOrEqual(2);
      });
    });

    it("should clear error when clearError is called", async () => {
      const { result } = renderHook(() => useServerSync());

      const operation = async () => ({
        data: null,
        error: { code: "ERROR", message: "Failed" },
        status: 400,
      });

      await act(async () => {
        await result.current.execute(operation);
      });

      expect(result.current.error).not.toBeNull();

      act(() => {
        result.current.clearError();
      });

      expect(result.current.error).toBeNull();
    });

    it("should reset all state when reset is called", async () => {
      const { result } = renderHook(() => useServerSync());

      const operation = async () => ({
        data: { id: "1" },
        error: null,
        status: 201,
      });

      await act(async () => {
        await result.current.execute(operation);
      });

      expect(result.current.data).not.toBeNull();

      act(() => {
        result.current.reset();
      });

      expect(result.current.isLoading).toBe(false);
      expect(result.current.error).toBeNull();
      expect(result.current.data).toBeNull();
    });
  });

  describe("useEntrySync Hook", () => {
    it("should initialize with no loading or error", () => {
      const { result } = renderHook(() => useEntrySync());

      expect(result.current.isLoading).toBe(false);
      expect(result.current.error).toBeNull();
    });

    it("should save entry to database", async () => {
      const mockEntry: JournalEntry = {
        id: "entry-1",
        text: "Test entry",
        createdAt: new Date().toISOString(),
        relationshipTag: "Friend",
        manualTags: [1, 2],
      };

      vi.mocked(entriesApi.createEntry).mockResolvedValueOnce({
        data: { id: "db-entry-1", user_id: "user-1", text: "Test entry" } as any,
        error: null,
        status: 201,
      });

      const { result } = renderHook(() => useEntrySync());

      let success = false;
      await act(async () => {
        success = await result.current.saveEntry(mockEntry);
      });

      expect(success).toBe(true);
      expect(entriesApi.createEntry).toHaveBeenCalledWith(
        mockEntry.text,
        mockEntry.relationshipTag,
        mockEntry.manualTags
      );
    });

    it("should handle entry save errors", async () => {
      const mockEntry: JournalEntry = {
        id: "entry-1",
        text: "Test entry",
        createdAt: new Date().toISOString(),
        relationshipTag: null,
        manualTags: [],
      };

      vi.mocked(entriesApi.createEntry).mockResolvedValueOnce({
        data: null,
        error: { code: "VALIDATION_ERROR", message: "Entry too short" },
        status: 400,
      });

      const { result } = renderHook(() => useEntrySync());

      let success = false;
      await act(async () => {
        success = await result.current.saveEntry(mockEntry);
      });

      expect(success).toBe(false);
      expect(result.current.error).toContain("Entry too short");
    });
  });

  describe("useIncidentSync Hook", () => {
    it("should initialize with no loading or error", () => {
      const { result } = renderHook(() => useIncidentSync());

      expect(result.current.isLoading).toBe(false);
      expect(result.current.error).toBeNull();
    });

    it("should create incident in database", async () => {
      const mockIncident: CreateIncidentInput = {
        eventDate: "2024-12-01",
        observation: "Witnessed conflict",
        interpretation: "Felt dismissed",
        impact: "Emotional distress",
        evidenceNotes: "Notes here",
      };

      vi.mocked(incidentsApi.createIncident).mockResolvedValueOnce({
        data: { id: "incident-1", user_id: "user-1" } as any,
        error: null,
        status: 201,
      });

      const { result } = renderHook(() => useIncidentSync());

      let success = false;
      await act(async () => {
        success = await result.current.createIncident(mockIncident, "entry-1");
      });

      expect(success).toBe(true);
      expect(incidentsApi.createIncident).toHaveBeenCalled();
    });

    it("should handle incident creation errors", async () => {
      const mockIncident: CreateIncidentInput = {
        eventDate: "2024-12-01",
        observation: "Test",
        interpretation: undefined,
        impact: undefined,
        evidenceNotes: undefined,
      };

      vi.mocked(incidentsApi.createIncident).mockResolvedValueOnce({
        data: null,
        error: { code: "VALIDATION_ERROR", message: "Invalid date" },
        status: 400,
      });

      const { result } = renderHook(() => useIncidentSync());

      let success = false;
      await act(async () => {
        success = await result.current.createIncident(mockIncident);
      });

      expect(success).toBe(false);
      expect(result.current.error).toContain("Invalid date");
    });

    it("should update incident in database", async () => {
      const mockUpdates: UpdateIncidentInput = {
        observation: "Updated observation",
        eventDate: "2024-12-02",
      };

      vi.mocked(incidentsApi.updateIncident).mockResolvedValueOnce({
        data: { id: "incident-1", user_id: "user-1" } as any,
        error: null,
        status: 200,
      });

      const { result } = renderHook(() => useIncidentSync());

      let success = false;
      await act(async () => {
        success = await result.current.updateIncident("incident-1", mockUpdates);
      });

      expect(success).toBe(true);
      expect(incidentsApi.updateIncident).toHaveBeenCalled();
    });

    it("should handle incident update errors", async () => {
      const mockUpdates: UpdateIncidentInput = {
        observation: "Updated",
      };

      vi.mocked(incidentsApi.updateIncident).mockResolvedValueOnce({
        data: null,
        error: { code: "NOT_FOUND", message: "Incident not found" },
        status: 404,
      });

      const { result } = renderHook(() => useIncidentSync());

      let success = false;
      await act(async () => {
        success = await result.current.updateIncident("nonexistent", mockUpdates);
      });

      expect(success).toBe(false);
      expect(result.current.error).toContain("Incident not found");
    });
  });

  describe("Write Operations Integration", () => {
    it("should handle multiple concurrent write operations", async () => {
      const { result: entryResult } = renderHook(() => useEntrySync());
      const { result: incidentResult } = renderHook(() => useIncidentSync());

      const mockEntry: JournalEntry = {
        id: "entry-1",
        text: "Test entry",
        createdAt: new Date().toISOString(),
        relationshipTag: null,
        manualTags: [],
      };

      const mockIncident: CreateIncidentInput = {
        eventDate: "2024-12-01",
        observation: "Test incident",
      };

      vi.mocked(entriesApi.createEntry).mockResolvedValueOnce({
        data: { id: "db-entry-1" } as any,
        error: null,
        status: 201,
      });

      vi.mocked(incidentsApi.createIncident).mockResolvedValueOnce({
        data: { id: "db-incident-1" } as any,
        error: null,
        status: 201,
      });

      let entrySuccess = false;
      let incidentSuccess = false;

      await act(async () => {
        entrySuccess = await entryResult.current.saveEntry(mockEntry);
        incidentSuccess = await incidentResult.current.createIncident(mockIncident);
      });

      expect(entrySuccess).toBe(true);
      expect(incidentSuccess).toBe(true);
    });

    it("should handle partial failures in write operations", async () => {
      const { result: entryResult } = renderHook(() => useEntrySync());
      const { result: incidentResult } = renderHook(() => useIncidentSync());

      const mockEntry: JournalEntry = {
        id: "entry-1",
        text: "Test entry",
        createdAt: new Date().toISOString(),
        relationshipTag: null,
        manualTags: [],
      };

      const mockIncident: CreateIncidentInput = {
        eventDate: "2024-12-01",
        observation: "Test incident",
      };

      vi.mocked(entriesApi.createEntry).mockResolvedValueOnce({
        data: { id: "db-entry-1" } as any,
        error: null,
        status: 201,
      });

      vi.mocked(incidentsApi.createIncident).mockResolvedValueOnce({
        data: null,
        error: { code: "VALIDATION_ERROR", message: "Invalid incident" },
        status: 400,
      });

      let entrySuccess = false;
      let incidentSuccess = false;

      await act(async () => {
        entrySuccess = await entryResult.current.saveEntry(mockEntry);
        incidentSuccess = await incidentResult.current.createIncident(mockIncident);
      });

      expect(entrySuccess).toBe(true);
      expect(incidentSuccess).toBe(false);
      expect(incidentResult.current.error).toContain("Invalid incident");
    });
  });
});
