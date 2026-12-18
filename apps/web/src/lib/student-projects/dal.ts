import "server-only";
import { cache } from "react";
import { apiFetch } from "@/lib/api/server-client";
import { requireRole } from "@/lib/auth/dal";
import type { CatalogOption } from "./types";

/** Categorías y tecnologías para los selectores del formulario (rutas públicas). */
export const getProjectFormOptions = cache(async () => {
    await requireRole(["student"]);

    const [categories, technologies] = await Promise.all([
        apiFetch<CatalogOption[]>("/api/categories", { auth: false }),
        apiFetch<CatalogOption[]>("/api/technologies", { auth: false }),
    ]);

    return { categories, technologies };
});
