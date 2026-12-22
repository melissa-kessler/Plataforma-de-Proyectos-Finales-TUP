import "server-only";
import { apiFetch } from "@/lib/api/server-client";
import type { AdminProjectsFilters } from "./admin-url";
import type { PaginatedAdminProjects } from "./admin-types";

export async function getAdminProjects(
  params?: AdminProjectsFilters & { limit?: number },
): Promise<PaginatedAdminProjects> {
  const query = new URLSearchParams();
  if (params?.page) query.set("page", String(params.page));
  if (params?.limit) query.set("limit", String(params.limit));
  if (params?.search?.trim()) query.set("search", params.search.trim());
  if (params?.status) query.set("status", params.status);
  if (params?.visibility) query.set("visibility", params.visibility);
  if (params?.order) query.set("order", params.order);

  const qs = query.toString();
  return apiFetch<PaginatedAdminProjects>(`/api/projects/admin${qs ? `?${qs}` : ""}`, { auth: true });
}