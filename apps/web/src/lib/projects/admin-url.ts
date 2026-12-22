import { ROUTES } from "@/constants";

export const PROJECT_STATUS_FILTERS = ["pending", "observed", "approved", "rejected"] as const;
export type ProjectStatusFilter = (typeof PROJECT_STATUS_FILTERS)[number];

export type VisibilityFilter = "public" | "private";
export type YearOrder = "asc" | "desc";

export type AdminProjectsFilters = {
  search?: string;
  status?: ProjectStatusFilter;
  visibility?: VisibilityFilter;
  order?: YearOrder;
  page?: number;
};

export function parseStatus(raw?: string | null): ProjectStatusFilter | undefined {
  return PROJECT_STATUS_FILTERS.find((s) => s === raw);
}

export function parseVisibility(raw?: string | null): VisibilityFilter | undefined {
  return raw === "public" || raw === "private" ? raw : undefined;
}

export function parseOrder(raw?: string | null): YearOrder | undefined {
  return raw === "asc" || raw === "desc" ? raw : undefined;
}

/** Arma la URL del listado conservando búsqueda, filtros, orden y página. */
export function buildAdminProjectsUrl({ search, status, visibility, order, page }: AdminProjectsFilters): string {
  const qs = new URLSearchParams();
  if (search) qs.set("search", search);
  if (status) qs.set("status", status);
  if (visibility) qs.set("visibility", visibility);
  if (order) qs.set("order", order);
  if (page && page > 1) qs.set("page", String(page));
  const query = qs.toString();
  return query ? `${ROUTES.adminProjects}?${query}` : ROUTES.adminProjects;
}