import { Suspense } from "react";
import {
    Alert,
    AppLink,
    Button,
    DashboardLayout,
    DefinitionList,
    InfoCard,
    SidebarItem,
    SidebarMenu,
    StatusPill,
    type AlertTone,
} from "@/components";
import { ROUTES, type ProjectStatus } from "@/constants";
import { getMyProjectDetail } from "@/lib/reviews/dal";

const formatDate = (iso: string | null) =>
    iso ? new Date(iso).toLocaleDateString("es-AR") : "—";

/** Qué color y qué título lleva el aviso de arriba según el estado actual. */
const STATUS_NOTICE: Record<ProjectStatus, { tone: AlertTone; title: string }> = {
    en_revision: { tone: "note", title: "Tu proyecto está en revisión." },
    observado: { tone: "warning", title: "El docente pidió cambios." },
    aprobado: { tone: "success", title: "¡Tu proyecto fue aprobado!" },
    rechazado: { tone: "error", title: "Tu proyecto fue rechazado." },
    borrador: { tone: "note", title: "Tu proyecto es un borrador." },
};

/** Estados en los que el alumno puede editar (aprobado vuelve a revisión al guardar). */
const EDITABLE: ProjectStatus[] = ["borrador", "observado", "aprobado"];

/** Lee el proyecto en el servidor (solo si es del alumno) y arma la pantalla. */
async function MyProjectData({ params }: { params: Promise<{ id: string }> }) {
    const { id } = await params;
    const project = await getMyProjectDetail(id);
    const notice = STATUS_NOTICE[project.status];
    const lastReview = project.history[0];

    return (
        <div className="flex flex-col gap-6">
            <div>
                <div className="mb-2 flex items-center gap-3">
                    <StatusPill status={project.status} />
                    <span className="text-ink-muted">{project.year}</span>
                </div>
                <h1 className="text-[40px] font-bold tracking-[-0.8px]">{project.title}</h1>
                <p className="mt-3 text-lg text-ink-muted">{project.description}</p>
                {EDITABLE.includes(project.status) && (
                    <Button href={ROUTES.editProject(id)} className="mt-5">
                        {project.status === "observado" ? "Corregir y reenviar" : "Editar proyecto"}
                    </Button>
                )}
            </div>

            {/* Comentario del docente */}
            <Alert tone={notice.tone} title={notice.title}>
                {project.status === "borrador"
                    ? "Todavía no lo enviaste a revisión. Podés seguir editándolo."
                    : project.status === "en_revision"
                      ? "Cuando el docente lo revise, vas a ver acá su respuesta."
                      : (lastReview?.comment ?? "El docente no dejó comentarios.")}
            </Alert>

            <InfoCard title="Historial de revisiones">
                {project.history.length === 0 ? (
                    <p className="text-ink-muted">Todavía no tiene revisiones.</p>
                ) : (
                    <ul className="m-0 flex list-none flex-col gap-4 p-0">
                        {project.history.map((item) => (
                            <li key={item.id} className="border-t border-line-soft pt-4 first:border-t-0 first:pt-0">
                                <div className="mb-1 flex flex-wrap items-center gap-3">
                                    <StatusPill status={item.decision} />
                                    <span className="text-sm text-ink-muted">
                                        {item.reviewer} · {formatDate(item.createdAt)}
                                    </span>
                                </div>
                                <p className="m-0">{item.comment ?? "Sin comentarios."}</p>
                            </li>
                        ))}
                    </ul>
                )}
            </InfoCard>

            <InfoCard title="Datos del envío">
                <DefinitionList
                    items={[
                        { label: "Estudiantes", value: project.students.join(", ") },
                        { label: "Categoría", value: project.category ?? "—" },
                        { label: "Tecnologías", value: project.technologies.join(", ") || "—" },
                        { label: "Enviado", value: formatDate(project.submittedAt) },
                        {
                            label: "Repositorio",
                            value: project.repositoryUrl ? (
                                <AppLink href={project.repositoryUrl}>Ver repositorio</AppLink>
                            ) : (
                                "—"
                            ),
                        },
                        {
                            label: "Demo",
                            value: project.demoUrl ? <AppLink href={project.demoUrl}>Ver demo</AppLink> : "—",
                        },
                    ]}
                />
            </InfoCard>
        </div>
    );
}

export default function MyProjectPage({ params }: { params: Promise<{ id: string }> }) {
    return (
        <DashboardLayout
            sidebar={
                <SidebarMenu label="Panel del alumno">
                    <SidebarItem label="Mis proyectos" href={ROUTES.myProjects} active />
                    <SidebarItem label="Cargar proyecto" href={ROUTES.newProject} />
                    <SidebarItem label="Mi perfil" href={ROUTES.profile} />
                </SidebarMenu>
            }
        >
            <AppLink href={ROUTES.myProjects} className="mb-6 inline-block">
                ← Volver a mis proyectos
            </AppLink>
            <Suspense fallback={<p className="text-ink-muted">Cargando proyecto…</p>}>
                <MyProjectData params={params} />
            </Suspense>
        </DashboardLayout>
    );
}
