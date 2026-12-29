import { redirect, unstable_rethrow } from "next/navigation";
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
import { buildExpiredSessionLoginUrl } from "@/lib/auth/dal";
import { cn } from "@/lib/cn";
import { getAdminProjects } from "@/lib/projects/admin-api";
import { getAuditLogs } from "@/lib/audit-logs/api";
import { formatAuditAction, formatAuditEntity } from "@/lib/audit-logs/presentation";
import type { AuditLogEntry } from "@/lib/audit-logs/types";
import { getPendingUsers, getUsers } from "@/lib/users/api";
import { ServerErrorState } from "@/app/_components/server-error-state";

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
    projectsInReview: number | string;
    recentLogs: AuditLogEntry[] | null;
  } | null = null;
  let errorStatus: number | null = null;

  try {
    const [usersResult, pendingResult, catalogResult, reviewResult, logsResult] =
      await Promise.all([
        getUsers({ page: 1, limit: 1 }),
        getPendingUsers({ page: 1, limit: 1 }),
        getPublicCatalog({ page: 1, limit: 1 }).catch((err) => {
          unstable_rethrow(err);
          return null;
        }),
        getAdminProjects({ page: 1, limit: 1, status: "pending" }).catch(
          (err) => {
            unstable_rethrow(err);
            return null;
          },
        ),
        getAuditLogs({ page: 1, limit: 5 }).catch((err) => {
          unstable_rethrow(err);
          return null;
        }),
      ]);

    metrics = {
      registeredUsers: usersResult.meta.total,
      pendingRequests: pendingResult.meta.total,
      publishedProjects: catalogResult ? catalogResult.meta.total : "—",
      projectsInReview: reviewResult ? reviewResult.meta.total : "—",
      recentLogs: logsResult?.data ?? null,
    };
  } catch (err) {
    unstable_rethrow(err);
    errorStatus = err instanceof ApiError ? err.status : 503;
  }

  if (errorStatus === 401) {
    redirect(buildExpiredSessionLoginUrl(ROUTES.dashboard));
  }
  if (errorStatus === 403) {
    return <AdminAccessDenied />;
  }
  if (!metrics) {
    return <ServerErrorState compact title="No pudimos cargar el resumen" />;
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
        <StatCard
          value={metrics.projectsInReview}
          label="Proyectos en revisión"
        />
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

          <AppLink
            href={ROUTES.adminProjects}
            className={cn(
              cardStyles({ padding: "md", lift: true }),
              "flex flex-col gap-2",
            )}
          >
            <h3 className="text-xl font-bold text-ink">Moderar proyectos</h3>
            <p className="text-[15px] leading-relaxed text-ink-muted">
              Consultá todos los proyectos de la plataforma, buscalos por nombre
              o autor y filtralos por estado y visibilidad.
            </p>
            <span className="mt-auto pt-2 text-[15px] font-semibold text-brand">
              Ir a proyectos ›
            </span>
          </AppLink>

          <AppLink
            href={ROUTES.adminLogs}
            className={cn(
              cardStyles({ padding: "md", lift: true }),
              "flex flex-col gap-2",
            )}
          >
            <div className="flex items-start justify-between gap-2">
              <h3 className="text-xl font-bold text-ink">Ver logs</h3>
            </div>
            <p className="text-[15px] leading-relaxed text-ink-muted">
              Consultá la actividad y los errores de la plataforma.
            </p>
            <span className="mt-auto pt-2 text-[15px] font-semibold text-brand">
              Ir a logs ›
            </span>
          </AppLink>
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
          <AppLink href={ROUTES.adminLogs} className="text-sm font-semibold text-brand">
            Ver todos los logs ›
          </AppLink>
        </div>

        <Card padding="md">
          {!metrics.recentLogs ? (
            <p className="text-[15px] text-ink-muted">
              No pudimos cargar la actividad reciente.
            </p>
          ) : metrics.recentLogs.length === 0 ? (
            <p className="text-[15px] text-ink-muted">
              Todavía no hay actividad registrada.
            </p>
          ) : (
            <ul className="divide-y divide-line-soft">
              {metrics.recentLogs.map((log) => (
                <li
                  key={log.id}
                  className="flex flex-wrap items-center justify-between gap-3 py-3 first:pt-0 last:pb-0"
                >
                  <div className="min-w-0 space-y-1">
                    <p className="truncate font-mono text-xs text-ink">
                      {formatAuditAction(log)} · {formatAuditEntity(log)}
                    </p>
                    <p className="truncate text-sm text-ink-muted">
                      {log.actorEmail ?? "No autenticado"}
                    </p>
                  </div>
                  <Pill
                    tone={
                      log.statusCode !== null && log.statusCode >= 400
                        ? "rejected"
                        : "approved"
                    }
                  >
                    {log.statusCode ?? "Registrado"}
                  </Pill>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </section>
    </div>
  );
}