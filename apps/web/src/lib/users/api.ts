import "server-only";
import { apiFetch } from "@/lib/api/server-client";
import type { CreateUserPayload, PaginatedResult, SafeUser } from "./types";

type PaginationParams = {
  page?: number;
  limit?: number;
};

function buildPaginationQuery(params?: PaginationParams): string {
  const query = new URLSearchParams();

  if (params?.page && params.page >= 1) {
    query.set("page", String(Math.floor(params.page)));
  }

  if (params?.limit && params.limit >= 1) {
    query.set("limit", String(Math.min(50, Math.floor(params.limit))));
  }

  const qs = query.toString();
  return qs ? `?${qs}` : "";
}

export async function getPendingUsers(
  params?: PaginationParams,
): Promise<PaginatedResult<SafeUser>> {
  const qs = buildPaginationQuery(params);
  return apiFetch<PaginatedResult<SafeUser>>(`/api/users/pending${qs}`, {
    auth: true,
  });
}

export async function getUsers(
  params?: PaginationParams,
): Promise<PaginatedResult<SafeUser>> {
  const qs = buildPaginationQuery(params);
  return apiFetch<PaginatedResult<SafeUser>>(`/api/users${qs}`, {
    auth: true,
  });
}

export async function createUser(
  payload: CreateUserPayload,
): Promise<SafeUser> {
  return apiFetch<SafeUser>("/api/users", {
    method: "POST",
    auth: true,
    body: payload,
  });
}

export type AdminUsersPageData = {
  pendingResult: PaginatedResult<SafeUser>;
  usersResult: PaginatedResult<SafeUser>;
  fetchedAt: number;
};

export async function getAdminUsersPageData(params: {
  page: number;
  pendingPage: number;
}): Promise<AdminUsersPageData> {
  const [pendingResult, usersResult] = await Promise.all([
    getPendingUsers({ page: params.pendingPage, limit: 10 }),
    getUsers({ page: params.page, limit: 50 }),
  ]);

  return {
    pendingResult,
    usersResult,
    fetchedAt: Date.now(),
  };
}
