/** Datos mínimos de un proyecto para listados (RF-013: portada, título, resumen, categoría y tecnologías). */
export type ProjectSummary = {
  id: string;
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
