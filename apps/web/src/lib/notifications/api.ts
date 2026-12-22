import "server-only";
import { apiFetch } from "@/lib/api/server-client";
import type {
  Notification,
  PaginatedResult,
  UnreadCountResponse,
} from "./types";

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

export async function getNotifications(
  params?: PaginationParams,
): Promise<PaginatedResult<Notification>> {
  const qs = buildPaginationQuery(params);
  return apiFetch<PaginatedResult<Notification>>(`/api/notifications${qs}`, {
    auth: true,
  });
}

export async function getUnreadNotificationsCount(): Promise<UnreadCountResponse> {
  return apiFetch<UnreadCountResponse>("/api/notifications/unread-count", {
    auth: true,
  });
}

export async function markNotificationAsRead(
  id: string,
): Promise<Notification> {
  return apiFetch<Notification>(`/api/notifications/${id}/read`, {
    method: "PATCH",
    auth: true,
  });
}

export async function markAllNotificationsAsRead(): Promise<void> {
  return apiFetch<void>("/api/notifications/read-all", {
    method: "PATCH",
    auth: true,
  });
}
