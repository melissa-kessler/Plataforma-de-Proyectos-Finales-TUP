import "server-only";
import { apiFetch } from "@/lib/api/server-client";
import type { PaginatedAdminProjects } from "./admin-types";

export async function getAdminProjects(params?: {
  page?: number;
  limit?: number;
  search?: string;
}): Promise<PaginatedAdminProjects> {
  const query = new URLSearchParams();
  if (params?.page) query.set("page", String(params.page));
  if (params?.limit) query.set("limit", String(params.limit));
  if (params?.search?.trim()) query.set("search", params.search.trim());

  const qs = query.toString();
  return apiFetch<PaginatedAdminProjects>(
    `/api/projects/admin${qs ? `?${qs}` : ""}`,
    { auth: true },
  );
}