/** Datos mínimos de un proyecto para listados (portada, título, resumen, categoría y tecnologías). */
export type ProjectSummary = {
  id: number;
  title: string;
  summary: string;
  techs: string[];
  /** "Nombre Apellido" o "Nombre Apellido y otros". */
  author: string;
  year?: number | string;
  coverUrl?: string | null;
  /** Ruta de la ficha: `/proyectos/${id}`. */
  href: string;
};
