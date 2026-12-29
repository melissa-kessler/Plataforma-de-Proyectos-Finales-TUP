import { Suspense } from "react";
import type { Metadata } from "next";
import { redirect, unstable_rethrow } from "next/navigation";
import { Alert, Button, Card } from "@/components";
import { ROUTES } from "@/constants";
import { ApiError } from "@/lib/api/server-client";
import { getAuditLogs } from "@/lib/audit-logs/api";
import { buildExpiredSessionLoginUrl, getSession } from "@/lib/auth/dal";
import { ServerErrorState } from "@/app/_components/server-error-state";
import { AuditLogsManagementClient } from "./_components/audit-logs-management-client";

export const metadata: Metadata = {
  title: "Logs de auditoría",
};

type PageProps = {
  searchParams: Promise<{ page?: string | string[] }>;
};

function parsePositivePage(raw?: string | string[]): number {
  const value = Array.isArray(raw) ? raw[0] : raw;
  if (!value) return 1;
  const parsed = Number.parseInt(value, 10);
  return Number.isFinite(parsed) && parsed >= 1 ? parsed : 1;
}

function AdminAccessDenied() {
  return (
    <Card padding="lg" className="space-y-5">
      <Alert tone="error" title="Acceso denegado.">
        No tenés permisos de administrador para consultar los logs.
      </Alert>
      <div>
        <Button href={ROUTES.home} variant="outline">
          Volver al inicio
        </Button>
      </div>
    </Card>
  );
}

function LogsSkeleton() {
  return (
    <div className="animate-pulse space-y-8">
      <div className="space-y-3">
        <div className="h-10 w-72 rounded bg-line" />
        <div className="h-5 w-full max-w-xl rounded bg-line-soft" />
      </div>
      <Card className="h-96 bg-brand-wash/40" />
    </div>
  );
}

async function AuditLogsContent({ searchParams }: PageProps) {
  const [params, session] = await Promise.all([searchParams, getSession()]);

  if (session.status === "unavailable") {
    return <ServerErrorState compact title="No pudimos cargar los logs" />;
  }
  if (session.status === "unauthenticated") {
    redirect(buildExpiredSessionLoginUrl(ROUTES.adminLogs));
  }
  if (!session.user.roles.includes("admin")) {
    return <AdminAccessDenied />;
  }

  const page = parsePositivePage(params.page);
  let result = null;
  let errorStatus: number | null = null;

  try {
    result = await getAuditLogs({ page, limit: 20 });
  } catch (err) {
    unstable_rethrow(err);
    errorStatus = err instanceof ApiError ? err.status : 503;
  }

  if (errorStatus === 401) {
    redirect(buildExpiredSessionLoginUrl(ROUTES.adminLogs));
  }
  if (errorStatus === 403) {
    return <AdminAccessDenied />;
  }
  if (!result) {
    return <ServerErrorState compact title="No pudimos cargar los logs" />;
  }
  if (page > 1 && result.data.length === 0) {
    redirect(ROUTES.adminLogs);
  }

  return (
    <div className="space-y-10">
      <header className="space-y-2">
        <h1 className="text-[40px] leading-tight font-bold tracking-[-0.8px] text-ink">
          Logs de auditoría
        </h1>
        <p className="text-lg text-ink-muted">
          Actividad y errores registrados en las solicitudes a la plataforma.
        </p>
      </header>
      <AuditLogsManagementClient result={result} />
    </div>
  );
}

export default function AdminLogsPage({ searchParams }: PageProps) {
  return (
    <Suspense fallback={<LogsSkeleton />}>
      <AuditLogsContent searchParams={searchParams} />
    </Suspense>
  );
}
