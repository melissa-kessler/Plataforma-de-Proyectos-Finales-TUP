/**
 * Constantes globales de la plataforma. Importalas desde "@/constants" (nunca hardcodees
 * textos de estados, roles, carreras ni límites dentro de un componente o página).
 * Los valores de negocio salen de los requerimientos (RF-001…RF-015).
 */

/* ───────────── Marca (espejo de tokens.css, para usar en JS: gráficos, estilos inline, emails) ───────────── */
export const BRAND = {
  brand: "#BF1650",
  brandDark: "#A3123F",
  brandDeep: "#8E1030",
  brandInk: "#9B1240",
  brandTint: "#FDECF1",
  brandWash: "#FCF4F6",
  ink: "#1F1F24",
  inkSoft: "#3A3338",
  inkNav: "#5B4F55",
  inkMuted: "#5F5A5E",
  line: "#EBDDE2",
  lineField: "#D9C5CC",
  footer: "#240B14",
} as const;

export const FONT_FAMILY = "Inter";

/* ───────────── Sitio ───────────── */
export const SITE = {
  name: "Proyectos Finales TUP UTN.BA",
  brand: "UTN.BA",
  logo: { src: "/images/logo.png", width: 2292, height: 418 },
  institution: "Universidad Tecnológica Nacional · Facultad Regional Buenos Aires",
  topBarText: "Tecnicatura Universitaria en Programación",
  footerDescription:
    "Plataforma de Proyectos Finales de la Tecnicatura Universitaria en Programación.",
} as const;

/** Enlaces de la franja superior. Reemplazá "#" por las URLs institucionales reales. */
export const TOP_BAR_LINKS = [
  { label: "Acceso Alumnos ↗", href: "/login" },
  { label: "Contacto", href: "https://sceu.frba.utn.edu.ar/contacto" },
  { label: "Ir a UTN.BA ↗", href: "https://www.frba.utn.edu.ar/" },
] as const;

/* ───────────── Roles (RF-002, RF-009) ───────────── */
export const ROLES = ["alumno", "docente", "admin"] as const;
export type Role = (typeof ROLES)[number];
export const ROLE_LABELS: Record<Role, string> = { alumno: "Alumno", docente: "Docente", admin: "Administrador" };
/** Panel al que redirige el login según el rol. */
export const ROLE_HOME: Record<Role, string> = {
  alumno: "/dashboard",
  docente: "/dashboard",
  admin: "/dashboard",
};

/* ───────────── Categorías ───────────── */
export const PROJECT_CATEGORIES = ["Aplicación web", "Sistema de gestión", "Análisis de datos", "IoT / Embebidos"] as const;
export type ProjectCategory = (typeof PROJECT_CATEGORIES)[number];

/** Sugerencias iniciales del catálogo de tecnologías (el admin las edita en Configuración). */
export const TECH_SUGGESTIONS = ["React", "Node.js", "Python", "Java", ".NET", "PostgreSQL", "Docker", "REST API"] as const;

/* ───────────── Estados ───────────── */
export type StatusTone = "review" | "observed" | "approved" | "rejected" | "neutral" | "brand";

/** Estado de revisión de un proyecto (RF-007, RF-008). */
export const PROJECT_STATUSES = ["en_revision", "observado", "aprobado", "rechazado", "borrador"] as const;
export type ProjectStatus = (typeof PROJECT_STATUSES)[number];
export const PROJECT_STATUS: Record<ProjectStatus, { label: string; tone: StatusTone }> = {
  en_revision: { label: "En revisión", tone: "review" },
  observado: { label: "Observado", tone: "observed" },
  aprobado: { label: "Aprobado", tone: "approved" },
  rechazado: { label: "Rechazado", tone: "rejected" },
  borrador: { label: "Borrador", tone: "brand" },
};

/** Visibilidad de un proyecto (RF-004, RF-010). */
export const VISIBILITIES = ["publico", "privado", "baja"] as const;
export type Visibility = (typeof VISIBILITIES)[number];
export const VISIBILITY: Record<Visibility, { label: string; tone: StatusTone }> = {
  publico: { label: "Público", tone: "approved" },
  privado: { label: "Privado", tone: "neutral" },
  baja: { label: "Baja", tone: "rejected" },
};

/** Estado de una cuenta de usuario (RF-009). */
export const USER_STATUSES = ["pendiente", "activo", "suspendido", "rechazado"] as const;
export type UserStatus = (typeof USER_STATUSES)[number];
export const USER_STATUS: Record<UserStatus, { label: string; tone: StatusTone }> = {
  pendiente: { label: "Pendiente", tone: "review" },
  activo: { label: "Activo", tone: "approved" },
  suspendido: { label: "Suspendido", tone: "neutral" },
  rechazado: { label: "Rechazado", tone: "rejected" },
};

/** Estado de una invitación a integrar un proyecto (RF-006). */
export const INVITATION_STATUS: Record<"pendiente" | "aceptada" | "rechazada", { label: string; tone: StatusTone }> = {
  pendiente: { label: "Pendiente", tone: "review" },
  aceptada: { label: "Aceptada", tone: "approved" },
  rechazada: { label: "Rechazada", tone: "rejected" },
};

/** Dictámenes del docente (RF-008). */
export const REVIEW_DECISIONS = {
  approved: { label: "Aprobar", resultLabel: "Aprobado", requiresComments: false },
  observed: { label: "Observar", resultLabel: "Observado", requiresComments: true },
  rejected: { label: "Rechazar", resultLabel: "Rechazado", requiresComments: true },
} as const;

/* ───────────── Límites y reglas de negocio ───────────── */
export const LIMITS = {
  /** RF-005: máximo de imágenes por proyecto (configurable por el admin). */
  maxImages: 5,
  maxImageMB: 5,
  imageTypes: ["image/png", "image/jpeg"],
  /** Se muestra en las tarjetas del catálogo. */
  summaryMaxChars: 160,
  /** RF-001. */
  passwordMinChars: 8,
  /** Habilidades por perfil de usuario. */
  maxSkills: 20,
  maxSkillChars: 50,
  /** Objetivo de tiempo de respuesta del equipo docente. */
  reviewSlaBusinessDays: 15,
  /** Retención por defecto de logs. */
  logRetentionDays: 90,
  /** Proyectos por página en listados. */
  pageSize: 9,
} as const;

/* ───────────── Rutas ───────────── */
export const ROUTES = {
  home: "/",
  projects: "/proyectos",
  project: (id: string | number) => `/proyectos/${id}`,
  students: "/estudiantes",
  student: (id: string) => `/estudiantes/${id}`,
  login: "/login",
  register: "/register",
  forgotPassword: "/recuperar-contrasena",
  resetPassword: "/restablecer-contrasena",
  myProjects: "/mis-proyectos",
  newProject: "/mis-proyectos/nuevo",
  profile: "/perfil",
  dashboard: "/dashboard",
  teacherPanel: "/docente",
  review: (id: string) => `/docente/revision/${id}`,
  adminPanel: "/admin",
  myProject: (id: string) => `/mis-proyectos/${id}`,
  adminUsers: "/admin/usuarios",
  editProject: (id: string) => `/mis-proyectos/${id}/editar`,
  adminProjects: "/admin/proyectos",
  adminLogs: "/admin/logs",
} as const;

/* ───────────── Navegación por rol ───────────── */
type NavLinkDef = { label: string; href: string };

export const NAV_LINKS: Record<"publico" | Role, NavLinkDef[]> = {
  publico: [
    { label: "Inicio", href: ROUTES.home },
    { label: "Proyectos", href: ROUTES.projects },
    { label: "Estudiantes", href: ROUTES.students },
    { label: "Publicar", href: ROUTES.login },
  ],
  alumno: [
    { label: "Panel", href: ROUTES.dashboard },
    { label: "Mi perfil", href: ROUTES.profile },
    { label: "Catálogo", href: ROUTES.projects },
  ],
  docente: [
    { label: "Panel", href: ROUTES.dashboard },
    { label: "Catálogo", href: ROUTES.projects },
  ],
  admin: [
    { label: "Panel", href: ROUTES.dashboard },
    { label: "Catálogo", href: ROUTES.projects },
  ],
};

/** Menú lateral del panel de administración. */
export const ADMIN_MENU = ["Resumen", "Usuarios", "Proyectos", "Logs", "Configuración"] as const;
