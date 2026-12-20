import { Button, EmptyState, Pill } from "@/components";
import { ROUTES } from "@/constants";

const COPY_BY_ROLE: Record<
  "professor" | "student",
  {
    subtitle: string;
    emptyTitle: string;
    emptyDescription: string;
  }
> = {
  professor: {
    subtitle: "Resumen de revisiones y dictámenes de proyectos finales.",
    emptyTitle: "Panel docente próximamente",
    emptyDescription:
      "Muy pronto vas a poder ver acá los proyectos asignados para revisar, dictámenes pendientes y el historial de evaluaciones.",
  },
  student: {
    subtitle: "Estado de tus proyectos finales y accesos rápidos.",
    emptyTitle: "Panel de estudiante próximamente",
    emptyDescription:
      "Muy pronto vas a poder cargar, editar y seguir el estado de revisión de tus proyectos finales desde este panel.",
  },
};

export function RoleDashboardPlaceholder({
  role,
  firstName,
}: {
  role: "professor" | "student";
  firstName: string;
}) {
  const copy = COPY_BY_ROLE[role];

  return (
    <div className="space-y-10">
      <header className="space-y-2">
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="text-[40px] leading-tight font-bold tracking-[-0.8px] text-ink">
            Resumen
          </h1>
          <Pill tone="neutral">Próximamente</Pill>
        </div>
        <p className="text-lg text-ink-muted">
          Hola {firstName}. {copy.subtitle}
        </p>
      </header>

      <EmptyState
        title={copy.emptyTitle}
        action={
          <div className="flex flex-wrap justify-center gap-3 pt-1">
            {role === "student" && (
              <Button href={ROUTES.profile}>Ir a mi perfil</Button>
            )}
            <Button href={ROUTES.projects} variant="outline">
              Explorar proyectos
            </Button>
          </div>
        }
      >
        {copy.emptyDescription}
      </EmptyState>
    </div>
  );
}
