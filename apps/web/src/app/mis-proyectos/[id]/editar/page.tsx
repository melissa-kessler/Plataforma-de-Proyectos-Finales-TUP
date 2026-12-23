import { Suspense } from "react";
import { redirect } from "next/navigation";
import { AppLink, DashboardLayout, SidebarItem, SidebarMenu } from "@/components";
import { ROUTES } from "@/constants";
import { getMyProjectForEdit, getProjectFormOptions } from "@/lib/student-projects/dal";
import { ProjectForm } from "../../_components/project-form";

/** Trae el proyecto y los catálogos, y arma el formulario ya completado. */
async function EditProjectForm({ params }: { params: Promise<{ id: string }> }) {
    const { id } = await params;
    const [project, { categories, technologies }] = await Promise.all([
        getMyProjectForEdit(id),
        getProjectFormOptions(),
    ]);

    // En revisión o rechazado no se puede editar: lo mandamos al detalle
    if (project.status === "pending" || project.status === "rejected") {
        redirect(ROUTES.myProject(id));
    }

    return (
        <ProjectForm
            categories={categories}
            technologies={technologies}
            projectId={project.id}
            status={project.status}
            initial={{
                title: project.title,
                description: project.description,
                year: project.year,
                categoryId: project.categoryId ?? undefined,
                technologyIds: project.technologyIds,
                repositoryUrl: project.repositoryUrl ?? undefined,
                demoUrl: project.demoUrl ?? undefined,
            }}
        />
    );
}

export default function EditarProyectoPage({ params }: { params: Promise<{ id: string }> }) {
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
            <h1 className="text-[40px] font-bold tracking-[-0.8px]">Editar proyecto</h1>
            <p className="mt-2 mb-8 text-lg text-ink-muted">
                Corregí lo que haga falta y volvé a enviarlo a revisión.
            </p>
            <Suspense fallback={<p className="text-ink-muted">Cargando proyecto…</p>}>
                <EditProjectForm params={params} />
            </Suspense>
        </DashboardLayout>
    );
}