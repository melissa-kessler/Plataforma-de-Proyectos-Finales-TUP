import "server-only";
import { cache } from "react";
import { notFound } from "next/navigation";
import { apiFetch, ApiError } from "@/lib/api/server-client";
import { requireRole } from "@/lib/auth/dal";
import type { CatalogOption, EditableProject } from "./types";

/** Categorías y tecnologías para los selectores del formulario (rutas públicas). */
export const getProjectFormOptions = cache(async () => {
    await requireRole(["student"]);

    const [categories, technologies] = await Promise.all([
        apiFetch<CatalogOption[]>("/api/categories", { auth: false }),
        apiFetch<CatalogOption[]>("/api/technologies", { auth: false }),
    ]);

    return { categories, technologies };
});

/** Proyecto del alumno para editar. Si no es suyo o no existe → página 404. */
export const getMyProjectForEdit = cache(async (id: string): Promise<EditableProject> => {
    await requireRole(["student"]);
    try {
        return await apiFetch<EditableProject>(`/api/my-projects/${id}`);
    } catch (err) {
        if (err instanceof ApiError && (err.status === 404 || err.status === 400)) {
            notFound();
        }
        throw err;
    }
});
