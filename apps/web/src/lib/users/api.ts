import "server-only";
import { apiFetch } from "@/lib/api/server-client";
import { normalizeUserSearch } from "./schemas";
import type {
  CreateUserPayload,
  PaginatedResult,
  SafeUser,
  UsersQueryParams,
} from "./types";

function buildUsersQuery(params?: UsersQueryParams): string {
  const query = new URLSearchParams();

  if (params?.page && params.page >= 1) {
    query.set("page", String(Math.floor(params.page)));
  }

  if (params?.limit && params.limit >= 1) {
    query.set("limit", String(Math.min(50, Math.floor(params.limit))));
  }

  const search = normalizeUserSearch(params?.search);
  if (search) {
    query.set("search", search);
  }

  const qs = query.toString();
  return qs ? `?${qs}` : "";
}

export async function getPendingUsers(
  params?: UsersQueryParams,
): Promise<PaginatedResult<SafeUser>> {
  const qs = buildUsersQuery(params);
  return apiFetch<PaginatedResult<SafeUser>>(`/api/users/pending${qs}`, {
    auth: true,
  });
}

export async function getUsers(
  params?: UsersQueryParams,
): Promise<PaginatedResult<SafeUser>> {
  const qs = buildUsersQuery(params);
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
  totalPendingCount: number;
  fetchedAt: number;
};

export async function getAdminUsersPageData(params: {
  page: number;
  pendingPage: number;
  search?: string;
  pendingSearch?: string;
}): Promise<AdminUsersPageData> {
  const search = normalizeUserSearch(params.search);
  const pendingSearch = normalizeUserSearch(params.pendingSearch);

  if (pendingSearch) {
    const [pendingResult, usersResult, pendingTotalResult] = await Promise.all([
      getPendingUsers({
        page: params.pendingPage,
        limit: 10,
        search: pendingSearch,
      }),
      getUsers({ page: params.page, limit: 50, search }),
      getPendingUsers({ page: 1, limit: 1 }),
    ]);

    return {
      pendingResult,
      usersResult,
      totalPendingCount: pendingTotalResult.meta.total,
      fetchedAt: Date.now(),
    };
  }

  const [pendingResult, usersResult] = await Promise.all([
    getPendingUsers({ page: params.pendingPage, limit: 10 }),
    getUsers({ page: params.page, limit: 50, search }),
  ]);

  return {
    pendingResult,
    usersResult,
    totalPendingCount: pendingResult.meta.total,
    fetchedAt: Date.now(),
  };
}
