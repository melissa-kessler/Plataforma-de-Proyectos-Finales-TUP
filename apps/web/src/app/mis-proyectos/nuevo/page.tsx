import { Suspense } from "react";
import { DashboardLayout, SidebarItem, SidebarMenu } from "@/components";
import { ROUTES } from "@/constants";
import { getProjectFormOptions } from "@/lib/student-projects/dal";
import { ProjectForm } from "../_components/project-form";

/** Trae categorías y tecnologías en el servidor y arma el formulario. */
async function NewProjectForm() {
    const { categories, technologies } = await getProjectFormOptions();
    return <ProjectForm categories={categories} technologies={technologies} />;
}

export default function NuevoProyectoPage() {
    return (
        <DashboardLayout
            sidebar={
                <SidebarMenu label="Panel del alumno">
                    <SidebarItem label="Mis proyectos" href={ROUTES.myProjects} />
                    <SidebarItem label="Cargar proyecto" href={ROUTES.newProject} active />
                    <SidebarItem label="Mi perfil" href={ROUTES.profile} />
                </SidebarMenu>
            }
        >
            <h1 className="text-[40px] font-bold tracking-[-0.8px]">Cargar proyecto</h1>
            <p className="mt-2 mb-8 text-lg text-ink-muted">
                Guardalo como borrador las veces que quieras. Cuando esté listo, envialo a revisión.
            </p>
            <Suspense fallback={<p className="text-ink-muted">Cargando formulario…</p>}>
                <NewProjectForm />
            </Suspense>
        </DashboardLayout>
    );
}
