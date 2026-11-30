/**
 * API Layer Tests
 * Tests for all CRUD operations (mocked without real Supabase)
 */

import { describe, it, expect } from "vitest";
import { isSupabaseConfigured, getSupabaseStatus } from "../supabase";
import * as entriesApi from "../api/entries";
import * as incidentsApi from "../api/incidents";
import * as threadsApi from "../api/threads";
import * as correctionsApi from "../api/corrections";

describe("Supabase Configuration", () => {
  it("should report Supabase as unconfigured without credentials", () => {
    const configured = isSupabaseConfigured();
    expect(typeof configured).toBe("boolean");
  });

  it("should provide status information", () => {
    const status = getSupabaseStatus();
    expect(status).toHaveProperty("configured");
    expect(status).toHaveProperty("url");
    expect(status).toHaveProperty("anonKey");
  });
});

describe("Entries API - Unconfigured", () => {
  it("createEntry returns error when unconfigured", async () => {
    const response = await entriesApi.createEntry("Test entry");
    expect(response.error).toBeTruthy();
    expect(response.error?.code).toBe("UNCONFIGURED");
  });

  it("getEntries returns error when unconfigured", async () => {
    const response = await entriesApi.getEntries();
    expect(response.error).toBeTruthy();
    expect(response.error?.code).toBe("UNCONFIGURED");
  });

  it("getEntry returns error when unconfigured", async () => {
    const response = await entriesApi.getEntry("test-id");
    expect(response.error).toBeTruthy();
    expect(response.error?.code).toBe("UNCONFIGURED");
  });

  it("updateEntry returns error when unconfigured", async () => {
    const response = await entriesApi.updateEntry("test-id", { text: "Updated" });
    expect(response.error).toBeTruthy();
    expect(response.error?.code).toBe("UNCONFIGURED");
  });

  it("deleteEntry returns error when unconfigured", async () => {
    const response = await entriesApi.deleteEntry("test-id");
    expect(response.error).toBeTruthy();
    expect(response.error?.code).toBe("UNCONFIGURED");
  });

  it("getEntriesWithIncidents returns error when unconfigured", async () => {
    const response = await entriesApi.getEntriesWithIncidents(
      "2024-01-01",
      "2024-01-31"
    );
    expect(response.error).toBeTruthy();
    expect(response.error?.code).toBe("UNCONFIGURED");
  });
});

describe("Incidents API - Unconfigured", () => {
  it("createIncident returns error when unconfigured", async () => {
    const response = await incidentsApi.createIncident(
      undefined,
      "2024-01-15",
      "Test observation"
    );
    expect(response.error).toBeTruthy();
    expect(response.error?.code).toBe("UNCONFIGURED");
  });

  it("getIncidents returns error when unconfigured", async () => {
    const response = await incidentsApi.getIncidents();
    expect(response.error).toBeTruthy();
    expect(response.error?.code).toBe("UNCONFIGURED");
  });

  it("getIncident returns error when unconfigured", async () => {
    const response = await incidentsApi.getIncident("test-id");
    expect(response.error).toBeTruthy();
    expect(response.error?.code).toBe("UNCONFIGURED");
  });

  it("updateIncident returns error when unconfigured", async () => {
    const response = await incidentsApi.updateIncident("test-id", {
      observation: "Updated",
    });
    expect(response.error).toBeTruthy();
    expect(response.error?.code).toBe("UNCONFIGURED");
  });

  it("deleteIncident returns error when unconfigured", async () => {
    const response = await incidentsApi.deleteIncident("test-id");
    expect(response.error).toBeTruthy();
    expect(response.error?.code).toBe("UNCONFIGURED");
  });

  it("linkIncidents returns error when unconfigured", async () => {
    const response = await incidentsApi.linkIncidents("incident-1", "incident-2");
    expect(response.error).toBeTruthy();
    expect(response.error?.code).toBe("UNCONFIGURED");
  });

  it("unlinkIncidents returns error when unconfigured", async () => {
    const response = await incidentsApi.unlinkIncidents("incident-1", "incident-2");
    expect(response.error).toBeTruthy();
    expect(response.error?.code).toBe("UNCONFIGURED");
  });

  it("getLinkedIncidents returns error when unconfigured", async () => {
    const response = await incidentsApi.getLinkedIncidents("incident-1");
    expect(response.error).toBeTruthy();
    expect(response.error?.code).toBe("UNCONFIGURED");
  });

  it("getIncidentsByDateRange returns error when unconfigured", async () => {
    const response = await incidentsApi.getIncidentsByDateRange(
      "2024-01-01",
      "2024-01-31"
    );
    expect(response.error).toBeTruthy();
    expect(response.error?.code).toBe("UNCONFIGURED");
  });
});

describe("Threads API - Unconfigured", () => {
  it("confirmThread returns error when unconfigured", async () => {
    const response = await threadsApi.confirmThread("entry-1", 1);
    expect(response.error).toBeTruthy();
    expect(response.error?.code).toBe("UNCONFIGURED");
  });

  it("dismissThread returns error when unconfigured", async () => {
    const response = await threadsApi.dismissThread("entry-1", 1);
    expect(response.error).toBeTruthy();
    expect(response.error?.code).toBe("UNCONFIGURED");
  });

  it("getThreads returns error when unconfigured", async () => {
    const response = await threadsApi.getThreads();
    expect(response.error).toBeTruthy();
    expect(response.error?.code).toBe("UNCONFIGURED");
  });

  it("getThreadsByEntry returns error when unconfigured", async () => {
    const response = await threadsApi.getThreadsByEntry("entry-1");
    expect(response.error).toBeTruthy();
    expect(response.error?.code).toBe("UNCONFIGURED");
  });

  it("deleteThread returns error when unconfigured", async () => {
    const response = await threadsApi.deleteThread("thread-1");
    expect(response.error).toBeTruthy();
    expect(response.error?.code).toBe("UNCONFIGURED");
  });
});

describe("Corrections API - Unconfigured", () => {
  it("recordCorrection returns error when unconfigured", async () => {
    const response = await correctionsApi.recordCorrection(
      "incident-1",
      "accept",
      "Good detection"
    );
    expect(response.error).toBeTruthy();
    expect(response.error?.code).toBe("UNCONFIGURED");
  });

  it("getCorrectionsByIncident returns error when unconfigured", async () => {
    const response = await correctionsApi.getCorrectionsByIncident("incident-1");
    expect(response.error).toBeTruthy();
    expect(response.error?.code).toBe("UNCONFIGURED");
  });

  it("getAllCorrections returns error when unconfigured", async () => {
    const response = await correctionsApi.getAllCorrections();
    expect(response.error).toBeTruthy();
    expect(response.error?.code).toBe("UNCONFIGURED");
  });

  it("getCorrectionStats returns error when unconfigured", async () => {
    const response = await correctionsApi.getCorrectionStats();
    expect(response.error).toBeTruthy();
    expect(response.error?.code).toBe("UNCONFIGURED");
  });

  it("deleteCorrection returns error when unconfigured", async () => {
    const response = await correctionsApi.deleteCorrection("correction-1");
    expect(response.error).toBeTruthy();
    expect(response.error?.code).toBe("UNCONFIGURED");
  });
});

describe("API Response Structure", () => {
  it("should return consistent error response structure", async () => {
    const response = await entriesApi.createEntry("Test");
    expect(response).toHaveProperty("data");
    expect(response).toHaveProperty("error");
    expect(response).toHaveProperty("status");
    expect(response.data).toBeNull();
    expect(response.error).not.toBeNull();
    expect(response.error?.code).toBeDefined();
    expect(response.error?.message).toBeDefined();
  });
});

describe("API Error Codes", () => {
  it("should return UNCONFIGURED error code when Supabase not configured", async () => {
    const response = await entriesApi.getEntries();
    expect(response.error?.code).toBe("UNCONFIGURED");
    expect(response.status).toBe(500);
  });

  it("should return proper HTTP status codes", async () => {
    const createResponse = await entriesApi.createEntry("Test");
    expect(createResponse.status).toBe(500); // UNCONFIGURED

    const getResponse = await entriesApi.getEntries();
    expect(getResponse.status).toBe(500); // UNCONFIGURED
  });
});
