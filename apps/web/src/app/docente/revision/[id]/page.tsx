import { Suspense } from "react";
import {
    Alert,
    AppLink,
    Card,
    DashboardLayout,
    DefinitionList,
    InfoCard,
    SidebarItem,
    SidebarMenu,
    StatusPill,
} from "@/components";
import { ROUTES } from "@/constants";
import { getReviewDetail } from "@/lib/reviews/dal";
import { DecisionForm } from "./_components/decision-form";

const formatDate = (iso: string | null) =>
    iso ? new Date(iso).toLocaleDateString("es-AR") : "—";

/** Lee el proyecto en el servidor (con permisos) y arma la pantalla. */
async function ReviewDetailData({ params }: { params: Promise<{ id: string }> }) {
    const { id } = await params;
    const project = await getReviewDetail(id);
    const isPending = project.status === "en_revision";

    return (
        <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
            {/* Columna izquierda: el proyecto y su historial */}
            <div className="flex flex-col gap-6">
                <div>
                    <div className="mb-2 flex items-center gap-3">
                        <StatusPill status={project.status} />
                        <span className="text-ink-muted">{project.year}</span>
                    </div>
                    <h1 className="text-[40px] font-bold tracking-[-0.8px]">{project.title}</h1>
                    <p className="mt-3 text-lg text-ink-muted">{project.description}</p>
                </div>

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

                <InfoCard title="Historial de revisiones">
                    {project.history.length === 0 ? (
                        <p className="text-ink-muted">Todavía no tiene dictámenes.</p>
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
            </div>

            {/* Columna derecha: el dictamen */}
            <aside className="flex flex-col gap-4">
                {isPending ? (
                    <DecisionForm projectId={id} />
                ) : (
                    <Card padding="md">
                        <Alert tone="note" size="sm" title="Proyecto ya dictaminado">
                            Este proyecto no está en revisión. Su último dictamen está en el historial.
                        </Alert>
                    </Card>
                )}
            </aside>
        </div>
    );
}

export default function ReviewDetailPage({ params }: { params: Promise<{ id: string }> }) {
    return (
        <DashboardLayout
            sidebar={
                <SidebarMenu label="Panel docente">
                    <SidebarItem label="Proyectos asignados" href={ROUTES.teacherPanel} active />
                    <SidebarItem label="Catálogo público" href={ROUTES.projects} />
                </SidebarMenu>
            }
        >
            <AppLink href={ROUTES.teacherPanel} className="mb-6 inline-block">
                ← Volver a la bandeja
            </AppLink>
            <Suspense fallback={<p className="text-ink-muted">Cargando proyecto…</p>}>
                <ReviewDetailData params={params} />
            </Suspense>
        </DashboardLayout>
    );
}
