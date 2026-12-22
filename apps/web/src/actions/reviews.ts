"use server";

import { revalidatePath } from "next/cache";
import { apiFetch, ApiError } from "@/lib/api/server-client";
import { requireRole } from "@/lib/auth/dal";
import type { ReviewDecision } from "@/components";
import { ROUTES } from "@/constants";

export type DecideResult = { ok?: boolean; error?: string };

/** El docente dictamina un proyecto: llama a POST /api/reviews/:id/decision. */
export async function decideReviewAction(
    projectId: string,
    decision: ReviewDecision,
    comment: string,
): Promise<DecideResult> {
    await requireRole(["professor", "admin"]);

    try {
        await apiFetch(`/api/reviews/${projectId}/decision`, {
            method: "POST",
            body: { decision, comment: comment || undefined },
        });
    } catch (err) {
        if (err instanceof ApiError) {
            return { error: err.message };
        }
        return { error: "No se pudo guardar el dictamen. Intentá nuevamente." };
    }

    // Que la bandeja y el detalle muestren el estado nuevo
    revalidatePath(ROUTES.teacherPanel);
    revalidatePath(ROUTES.review(projectId));
    return { ok: true };
}