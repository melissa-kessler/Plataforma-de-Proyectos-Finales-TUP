"use server";

import { ApiError } from "@/lib/api/server-client";
import {
  getNotifications,
  getUnreadNotificationsCount,
  markAllNotificationsAsRead,
  markNotificationAsRead,
} from "@/lib/notifications/api";
import {
  notificationIdSchema,
  notificationsPaginationSchema,
} from "@/lib/notifications/schemas";
import type { Notification, PaginatedResult } from "@/lib/notifications/types";

export type GetNotificationsResult =
  | { ok: true; data: PaginatedResult<Notification> }
  | { ok: false; error: string; status?: number };

export type GetUnreadCountResult =
  | { ok: true; count: number }
  | { ok: false; error: string; status?: number };

export type MarkNotificationReadResult =
  | { ok: true; data: Notification }
  | { ok: false; error: string; status?: number };

export type MarkAllNotificationsReadResult =
  | { ok: true }
  | { ok: false; error: string; status?: number };

export async function getNotificationsAction(params?: {
  page?: number;
  limit?: number;
}): Promise<GetNotificationsResult> {
  const parsed = notificationsPaginationSchema.safeParse({
    page: params?.page ?? 1,
    limit: params?.limit ?? 10,
  });

  if (!parsed.success) {
    return {
      ok: false,
      error:
        parsed.error.issues[0]?.message ??
        "Parámetros de paginación inválidos.",
    };
  }

  try {
    const data = await getNotifications(parsed.data);
    return { ok: true, data };
  } catch (err) {
    if (err instanceof ApiError) {
      return { ok: false, error: err.message, status: err.status };
    }
    return {
      ok: false,
      error: "No se pudieron cargar las notificaciones.",
    };
  }
}

export async function getUnreadNotificationsCountAction(): Promise<GetUnreadCountResult> {
  try {
    const result = await getUnreadNotificationsCount();
    return { ok: true, count: result.count };
  } catch (err) {
    if (err instanceof ApiError) {
      return { ok: false, error: err.message, status: err.status };
    }
    return {
      ok: false,
      error: "No se pudo consultar el contador de notificaciones.",
    };
  }
}

export async function markNotificationAsReadAction(
  id: string,
): Promise<MarkNotificationReadResult> {
  const parsed = notificationIdSchema.safeParse(id);
  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? "ID de notificación inválido.",
    };
  }

  try {
    const data = await markNotificationAsRead(parsed.data);
    return { ok: true, data };
  } catch (err) {
    if (err instanceof ApiError) {
      return { ok: false, error: err.message, status: err.status };
    }
    return {
      ok: false,
      error: "No se pudo marcar la notificación como leída.",
    };
  }
}

export async function markAllNotificationsAsReadAction(): Promise<MarkAllNotificationsReadResult> {
  try {
    await markAllNotificationsAsRead();
    return { ok: true };
  } catch (err) {
    if (err instanceof ApiError) {
      return { ok: false, error: err.message, status: err.status };
    }
    return {
      ok: false,
      error: "No se pudieron marcar todas las notificaciones como leídas.",
    };
  }
}
