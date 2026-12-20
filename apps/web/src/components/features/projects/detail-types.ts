import type { TeamMember } from "./TeamList";

/** Datos ya listos para mostrar en la pantalla de detalle. */
export type ProjectDetailData = {
  id: number | string;
  title: string;
  /** Texto completo; se respetan los saltos de línea. */
  description: string;
  year: number;
  category?: string | null;
  techs: string[];
  /** Imágenes ya ordenadas; la primera es la portada. */
  images: Array<{ src: string; alt: string }>;
  demoUrl?: string | null;
  /** Solo se muestra el botón de GitHub si viene. */
  repoUrl?: string | null;
  /** Integrantes. `profileHref` solo está definido si el perfil es público. */
  team: TeamMember[];
  /** Docente que revisó el proyecto ("Docente tutor"). */
  tutor?: string | null;
  /** Funcionalidades principales (opcional). */
  features?: string[];
};
