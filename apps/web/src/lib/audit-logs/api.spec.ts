jest.mock("@/lib/api/server-client", () => ({
  apiFetch: jest.fn(),
}));

import { apiFetch } from "@/lib/api/server-client";
import { getAuditLogs } from "./api";
import type { AuditLogEntry } from "./types";

const mockedApiFetch = apiFetch as jest.Mock;

const result = {
  data: [
    {
      id: "log-1",
      actorId: null,
      actorEmail: null,
      action: "project.created",
      entityType: "project",
      entityId: "42",
      changes: { fields: ["title"], status: { from: null, to: "draft" } },
      method: null,
      path: null,
      statusCode: null,
      durationMs: null,
      error: null,
      createdAt: "2026-12-28T20:00:00.000Z",
    } satisfies AuditLogEntry,
  ],
  meta: {
    total: 1,
    page: 1,
    limit: 10,
    totalPages: 1,
    hasNextPage: false,
    hasPreviousPage: false,
  },
};

afterEach(() => jest.clearAllMocks());

describe("getAuditLogs", () => {
  it("requests the authenticated API with bounded pagination", async () => {
    mockedApiFetch.mockResolvedValue(result);

    await expect(getAuditLogs({ page: 3, limit: 100 })).resolves.toBe(result);

    expect(mockedApiFetch).toHaveBeenCalledWith(
      "/api/audit-logs?page=3&limit=50",
      { auth: true },
    );
  });

  it("omits invalid pagination values and propagates API errors", async () => {
    mockedApiFetch.mockRejectedValue(new Error("API unavailable"));

    await expect(getAuditLogs({ page: 0, limit: 0 })).rejects.toThrow(
      "API unavailable",
    );
    expect(mockedApiFetch).toHaveBeenCalledWith("/api/audit-logs", {
      auth: true,
    });
  });
});
