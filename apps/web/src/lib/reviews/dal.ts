import "server-only";
import { cache } from "react";
import { requireRole } from "@/lib/auth/dal";
import { MOCK_REVIEW_QUEUE } from "./mock-data";
import type { ReviewQueueItem } from "./types";

const DAY_MS = 24 * 60 * 60 * 1000;

function daysSince(isoDate: string): number {
    return Math.max(0, Math.floor((Date.now() - new Date(isoDate).getTime()) / DAY_MS));
}

/**
 * Bandeja del docente: proyectos enviados a revisión con su estado (RF-008).
 * Solo Docente o Admin. Si no tiene permiso, requireRole redirige.
 */

export const getReviewQueue = cache(async (): Promise<ReviewQueueItem[]> => {
    await requireRole(["professor", "admin"]);

    const items = MOCK_REVIEW_QUEUE;

    return items
        .map((item) => ({ ...item, daysWaiting: daysSince(item.submittedAt) }))
        .sort((a, b) => b.daysWaiting - a.daysWaiting);
});