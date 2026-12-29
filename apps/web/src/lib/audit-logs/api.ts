import "server-only";
import { apiFetch } from "@/lib/api/server-client";
import type { PaginatedResult } from "@/lib/users/types";
import type { AuditLogEntry } from "./types";

export async function getAuditLogs(params?: {
  page?: number;
  limit?: number;
}): Promise<PaginatedResult<AuditLogEntry>> {
  const query = new URLSearchParams();
  if (params?.page && params.page >= 1) {
    query.set("page", String(Math.floor(params.page)));
  }
  if (params?.limit && params.limit >= 1) {
    query.set("limit", String(Math.min(50, Math.floor(params.limit))));
  }

  const search = query.toString();
  return apiFetch<PaginatedResult<AuditLogEntry>>(
    `/api/audit-logs${search ? `?${search}` : ""}`,
    { auth: true },
  );
}
