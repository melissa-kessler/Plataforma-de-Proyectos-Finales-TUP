/** Una opción del catálogo (categoría o tecnología). */
export type CatalogOption = { id: number; name: string };

/** Estado del proyecto tal como lo devuelve la API. */
export type ApiProjectStatus = "draft" | "pending" | "observed" | "approved" | "rejected";

/** Proyecto para precargar el formulario de edición (GET /api/my-projects/:id). */
export type EditableProject = {
    id: number;
    status: ApiProjectStatus;
    title: string;
    description: string;
    year: number;
    categoryId: number | null;
    technologyIds: number[];
    repositoryUrl: string | null;
    demoUrl: string | null;
};

/** Lo que el formulario manda a la API (mismo formato que SaveProjectDto). */
export type ProjectFormValues = {
    title: string;
    description: string;
    year: number;
    categoryId?: number;
    technologyIds: number[];
    repositoryUrl?: string;
    demoUrl?: string;
};
