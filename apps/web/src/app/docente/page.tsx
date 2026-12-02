import { Suspense } from "react";
import { DashboardLayout, SidebarItem, SidebarMenu } from "@/components";
import { ROUTES } from "@/constants";
import { getReviewQueue } from "@/lib/reviews/dal";
import { ReviewInbox } from "./_components/review-inbox";

/** Lee los datos en el servidor (con permisos) y se los pasa a la bandeja interactiva. */
async function ReviewInboxData() {
    const items = await getReviewQueue();
    return <ReviewInbox items={items} />;
}

export default function DocentePage() {
    return (
        <DashboardLayout
            sidebar={
                <SidebarMenu label="Panel docente">
                    <SidebarItem label="Proyectos asignados" href={ROUTES.teacherPanel} active />
                    <SidebarItem label="Catálogo público" href={ROUTES.projects} />
                </SidebarMenu>
            }
        >
            <h1 className="text-[40px] font-bold tracking-[-0.8px]">Proyectos asignados</h1>
            <p className="mt-2 mb-8 text-lg text-ink-muted">
                Aprobá, observá o rechazá cada proyecto. Las observaciones y los rechazos requieren comentarios.
            </p>
            <Suspense fallback={<p className="text-ink-muted">Cargando proyectos…</p>}>
                <ReviewInboxData />
            </Suspense>
        </DashboardLayout>
    );
}