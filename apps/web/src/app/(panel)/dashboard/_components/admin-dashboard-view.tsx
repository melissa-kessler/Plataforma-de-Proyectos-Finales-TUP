import { redirect } from "next/navigation";
import {
  Alert,
  AppLink,
  Button,
  Card,
  cardStyles,
  Pill,
  StatCard,
  StatGrid,
} from "@/components";
import { ROUTES } from "@/constants";
import { getPublicCatalog } from "@/lib/api/projects";
import { ApiError } from "@/lib/api/server-client";
import { cn } from "@/lib/cn";
import { getPendingUsers, getUsers } from "@/lib/users/api";

function AdminAccessDenied() {
  return (
    <Card padding="lg" className="space-y-5">
      <Alert tone="error" title="Acceso denegado.">
        No tenés permisos de administrador para ver el resumen.
      </Alert>
      <div>
        <Button href={ROUTES.home} variant="outline">
          Volver al inicio
        </Button>
      </div>
    </Card>
  );
}

export async function AdminDashboardView() {
  let metrics: {
    registeredUsers: number;
    pendingRequests: number;
    publishedProjects: number | string;
  } | null = null;
  let errorStatus: number | null = null;
  let errorMessage: string | null = null;

  try {
    const [usersResult, pendingResult, catalogResult] = await Promise.all([
      getUsers({ page: 1, limit: 1 }),
      getPendingUsers({ page: 1, limit: 1 }),
      getPublicCatalog({ page: 1, limit: 1 }).catch(() => null),
    ]);

    metrics = {
      registeredUsers: usersResult.meta.total,
      pendingRequests: pendingResult.meta.total,
      publishedProjects: catalogResult ? catalogResult.meta.total : "—",
    };
  } catch (err) {
    if (err instanceof ApiError) {
      errorStatus = err.status;
      errorMessage = err.message;
    } else {
      throw err;
    }
  }

  if (errorStatus === 401) {
    redirect(`${ROUTES.login}?next=${ROUTES.dashboard}`);
  }

  if (errorStatus === 403) {
    return <AdminAccessDenied />;
  }

  if (!metrics) {
    return (
      <Card padding="lg" className="space-y-4">
        <Alert tone="error" title="No se pudo cargar el resumen.">
          {errorMessage ?? "Error inesperado en el servidor."}
        </Alert>
      </Card>
    );
  }

  return (
    <div className="space-y-10">
      <header className="space-y-2">
        <h1 className="text-[40px] leading-tight font-bold tracking-[-0.8px] text-ink">
          Resumen
        </h1>
        <p className="text-lg text-ink-muted">
          Estado general de la plataforma.
        </p>
      </header>

      <StatGrid>
        <StatCard
          value={metrics.registeredUsers}
          label="Usuarios registrados"
        />
        <StatCard
          value={metrics.pendingRequests}
          label="Solicitudes pendientes"
        />
        <StatCard
          value={metrics.publishedProjects}
          label="Proyectos publicados"
        />
        <Card
          aria-disabled="true"
          className="select-none bg-brand-wash/40 px-6 py-[22px] opacity-60"
        >
          <div className="flex items-start justify-between gap-2">
            <div className="text-4xl font-bold tracking-[-1px] text-ink-muted">
              —
            </div>
            <Pill tone="neutral">Próximamente</Pill>
          </div>
          <div className="mt-0.5 text-[15px] text-ink-muted">
            Proyectos en revisión
          </div>
        </Card>
      </StatGrid>

      <section aria-labelledby="shortcuts-heading" className="space-y-4">
        <h2
          id="shortcuts-heading"
          className="text-2xl font-bold tracking-[-0.3px] text-ink"
        >
          Accesos directos
        </h2>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
          <AppLink
            href={ROUTES.adminUsers}
            className={cn(
              cardStyles({ padding: "md", lift: true }),
              "flex flex-col gap-2",
            )}
          >
            <h3 className="text-xl font-bold text-ink">Gestionar usuarios</h3>
            <p className="text-[15px] leading-relaxed text-ink-muted">
              Aprobá solicitudes de registro, creá cuentas y asigná roles.
            </p>
            <span className="mt-auto pt-2 text-[15px] font-semibold text-brand">
              Ir a usuarios ›
            </span>
          </AppLink>

          <Card
            aria-disabled="true"
            padding="md"
            className="flex select-none flex-col gap-2 bg-brand-wash/40 opacity-60"
          >
            <div className="flex items-start justify-between gap-2">
              <h3 className="text-xl font-bold text-ink-muted">
                Moderar proyectos
              </h3>
              <Pill tone="neutral">Próximamente</Pill>
            </div>
            <p className="text-[15px] leading-relaxed text-ink-muted">
              Ocultá publicaciones o dalas de baja con confirmación.
            </p>
            <span className="mt-auto pt-2 text-[15px] font-semibold text-ink-faint">
              Disponible próximamente
            </span>
          </Card>

          <Card
            aria-disabled="true"
            padding="md"
            className="flex select-none flex-col gap-2 bg-brand-wash/40 opacity-60"
          >
            <div className="flex items-start justify-between gap-2">
              <h3 className="text-xl font-bold text-ink-muted">Ver logs</h3>
              <Pill tone="neutral">Próximamente</Pill>
            </div>
            <p className="text-[15px] leading-relaxed text-ink-muted">
              Accesos, cambios de cuentas, moderación y errores de correo.
            </p>
            <span className="mt-auto pt-2 text-[15px] font-semibold text-ink-faint">
              Disponible próximamente
            </span>
          </Card>
        </div>
      </section>

      <section aria-labelledby="recent-activity-heading" className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2
            id="recent-activity-heading"
            className="text-2xl font-bold tracking-[-0.3px] text-ink"
          >
            Actividad reciente
          </h2>
          <Pill tone="neutral">Próximamente</Pill>
        </div>

        <Card
          aria-disabled="true"
          padding="md"
          className="select-none bg-brand-wash/40 text-[15px] text-ink-muted opacity-70"
        >
          El registro cronológico de eventos y auditoría de la plataforma estará
          disponible cuando se habilite el módulo de logs.
        </Card>
      </section>
    </div>
  );
}
