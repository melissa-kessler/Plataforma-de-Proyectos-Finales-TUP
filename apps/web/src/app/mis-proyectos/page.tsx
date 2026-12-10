import { Suspense } from "react";
import {
    Alert,
    AppLink,
    Button,
    Card,
    DashboardLayout,
    EmptyState,
    SidebarItem,
    SidebarMenu,
    StatusPill,
} from "@/components";
import { ROUTES } from "@/constants";
import { getMyProjects } from "@/lib/reviews/dal";

const formatDate = (iso: string | null) =>
    iso ? new Date(iso).toLocaleDateString("es-AR") : "—";

/** Lee los proyectos del alumno en el servidor y arma la lista. */
async function MyProjectsData() {
    const projects = await getMyProjects();

    if (projects.length === 0) {
        return (
            <EmptyState
                title="Todavía no enviaste proyectos"
                action={<Button href={ROUTES.newProject}>Cargar proyecto</Button>}
            >
                Cuando envíes un proyecto a revisión, vas a ver acá su estado y las observaciones del docente.
            </EmptyState>
        );
    }

    return (
        <ul className="m-0 flex list-none flex-col gap-4 p-0">
            {projects.map((project) => (
                <Card as="li" key={project.id} padding="md">
                    <div className="mb-2 flex flex-wrap items-center gap-3">
                        <StatusPill status={project.status} />
                        <span className="text-sm text-ink-muted">
                            {project.year} · Enviado el {formatDate(project.submittedAt)}
                        </span>
                    </div>
                    <h2 className="text-2xl font-bold">
                        <AppLink href={ROUTES.myProject(String(project.id))} className="hover:underline">
                            {project.title}
                        </AppLink>
                    </h2>
                    {project.lastComment && (
                        <Alert tone="note" size="sm" title="Observación del docente:" className="mt-4">
                            {project.lastComment}
                        </Alert>
                    )}
                </Card>
            ))}
        </ul>
    );
}

export default function MisProyectosPage() {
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
            <h1 className="text-[40px] font-bold tracking-[-0.8px]">Mis proyectos</h1>
            <p className="mt-2 mb-8 text-lg text-ink-muted">
                El estado de cada proyecto que enviaste y lo que te dijo el docente.
            </p>
            <Suspense fallback={<p className="text-ink-muted">Cargando tus proyectos…</p>}>
                <MyProjectsData />
            </Suspense>
        </DashboardLayout>
    );
}
