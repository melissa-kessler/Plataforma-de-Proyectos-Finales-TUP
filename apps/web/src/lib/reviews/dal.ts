import "server-only";
import { cache } from "react";
import { requireRole } from "@/lib/auth/dal";
import { apiFetch } from "@/lib/api/server-client";
import type { ReviewQueueItem } from "./types";

/** Lo que devuelve GET /api/reviews/queue */
type ApiQueueItem = Omit<ReviewQueueItem, "status" | "career"> & {
    status: "pending" | "observed" | "approved" | "rejected";
};

/** Estados del back (inglés) → estados del front (español). */
const STATUS_MAP: Record<ApiQueueItem["status"], ReviewQueueItem["status"]> = {
    pending: "en_revision",
    observed: "observado",
    approved: "aprobado",
    rejected: "rechazado",
};

/**
 * Bandeja del docente: proyectos enviados a revisión (RF-008).
 * Solo Docente o Admin. Si no tiene permiso, requireRole redirige.
 */

export const getReviewQueue = cache(async (): Promise<ReviewQueueItem[]> => {
    await requireRole(["professor", "admin"]);

    const items = await apiFetch<ApiQueueItem[]>("/api/reviews/queue");

    return items.map((item) => ({
        ...item,
        status: STATUS_MAP[item.status],
        career: "", // el back todavía no tiene carrera
    }));
});