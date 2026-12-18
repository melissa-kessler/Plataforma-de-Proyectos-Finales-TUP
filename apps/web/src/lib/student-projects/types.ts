/** Una opción del catálogo (categoría o tecnología). */
export type CatalogOption = { id: number; name: string };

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
