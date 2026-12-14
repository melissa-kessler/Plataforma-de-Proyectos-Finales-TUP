import "server-only";
import { cache } from "react";
import { notFound } from "next/navigation";
import { requireRole } from "@/lib/auth/dal";
import { apiFetch, ApiError } from "@/lib/api/server-client";
import type { ReviewDetail, ReviewHistoryItem, ReviewQueueItem, StudentProjectItem } from "./types";

type ApiStatus = "pending" | "observed" | "approved" | "rejected";

/** Lo que devuelve GET /api/reviews/queue */
type ApiQueueItem = Omit<ReviewQueueItem, "status" | "career"> & {
    status: ApiStatus;
};

/** Lo que devuelve GET /api/reviews/:id */
type ApiDetail = Omit<ReviewDetail, "status" | "history"> & {
    status: ApiStatus;
    history: (Omit<ReviewHistoryItem, "decision"> & { decision: ApiStatus })[];
};

/** Estados del back (inglés) → estados del front (español). */
const STATUS_MAP: Record<ApiStatus, ReviewQueueItem["status"]> = {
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
        career: "", // al back le falta carrera
    }));
});

/** Detalle de un proyecto para revisar, con su historial. Si no existe → página 404. */
export const getReviewDetail = cache(async (id: string): Promise<ReviewDetail> => {
    await requireRole(["professor", "admin"]);

    let detail: ApiDetail;
    try {
        detail = await apiFetch<ApiDetail>(`/api/reviews/${id}`);
    } catch (err) {
        if (err instanceof ApiError && (err.status === 404 || err.status === 400)) {
            notFound();
        }
        throw err;
    }

    return {
        ...detail,
        status: STATUS_MAP[detail.status],
        history: detail.history.map((item) => ({
            ...item,
            decision: STATUS_MAP[item.decision],
        })),
    };
});

/** Proyectos del alumno logueado con su estado y la última observación. */
export const getMyProjects = cache(async (): Promise<StudentProjectItem[]> => {
    await requireRole(["student"]);

    const items = await apiFetch<(Omit<StudentProjectItem, "status"> & { status: ApiStatus })[]>(
        "/api/reviews/mine",
    );

    return items.map((item) => ({
        ...item,
        status: STATUS_MAP[item.status],
    }));
});

/** Detalle de un proyecto del alumno con todo el historial. Si no es suyo o no existe → página 404. */
export const getMyProjectDetail = cache(async (id: string): Promise<ReviewDetail> => {
    await requireRole(["student"]);

    let detail: ApiDetail;
    try {
        detail = await apiFetch<ApiDetail>(`/api/reviews/mine/${id}`);
    } catch (err) {
        if (err instanceof ApiError && (err.status === 404 || err.status === 400)) {
            notFound();
        }
        throw err;
    }

    return {
        ...detail,
        status: STATUS_MAP[detail.status],
        history: detail.history.map((item) => ({
            ...item,
            decision: STATUS_MAP[item.decision],
        })),
    };
});