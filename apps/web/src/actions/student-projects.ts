"use server";

import { revalidatePath } from "next/cache";
import { apiFetch, ApiError } from "@/lib/api/server-client";
import { requireRole } from "@/lib/auth/dal";
import { ROUTES } from "@/constants";
import type { ProjectFormValues } from "@/lib/student-projects/types";

export type SaveProjectResult = { id?: number; error?: string };

/**
 * Guarda el proyecto del alumno y, si `submit` es true, lo envía a revisión.
 * Sin `projectId` lo crea (POST); con `projectId` lo edita (PUT).
 */

export async function saveProjectAction(
    projectId: number | null,
    values: ProjectFormValues,
    submit: boolean,
): Promise<SaveProjectResult> {
    await requireRole(["student"]);

    let id = projectId;
    try {
        if (id === null) {
            const created = await apiFetch<{ id: number }>("/api/my-projects", {
                method: "POST",
                body: values,
            });
            id = created.id;
        } else {
            await apiFetch(`/api/my-projects/${id}`, { method: "PUT", body: values });
        }

        if (submit) {
            await apiFetch(`/api/my-projects/${id}/submit`, {
                method: "POST",
                body: { acceptAuthorship: true },
            });
        }
    } catch (err) {
        const message =
            err instanceof ApiError ? err.message : "No se pudo guardar el proyecto. Intentá nuevamente.";
        // Si el borrador ya se creó pero falló el envío, devolvemos el id para no duplicarlo
        return { id: id ?? undefined, error: message };
    }

    revalidatePath(ROUTES.myProjects);
    revalidatePath(ROUTES.myProject(String(id)));
    return { id };
}
