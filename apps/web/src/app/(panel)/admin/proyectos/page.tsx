import { Suspense } from "react";
import type { Metadata } from "next";
import { redirect, unstable_rethrow } from "next/navigation";
import { Alert, Button, Card } from "@/components";
import { ROUTES } from "@/constants";
import { ApiError } from "@/lib/api/server-client";
import { buildExpiredSessionLoginUrl, getSession } from "@/lib/auth/dal";
import { getAdminProjects } from "@/lib/projects/admin-api";
import {
  buildAdminProjectsUrl,
  parseOrder,
  parseStatus,
  parseVisibility,
} from "@/lib/projects/admin-url";
import type { PaginatedAdminProjects } from "@/lib/projects/admin-types";
import { ServerErrorState } from "@/app/_components/server-error-state";
import { ProjectsManagementClient } from "./_components/projects-management-client";

export const metadata: Metadata = {
  title: "Proyectos",
};

const PAGE_SIZE = 10;

type PageProps = {
  searchParams: Promise<{
    page?: string;
    search?: string;
    status?: string;
    visibility?: string;
    order?: string;
  }>;
};

function parsePositivePage(raw?: string): number {
  if (!raw) return 1;
  const parsed = Number.parseInt(raw, 10);
  return Number.isFinite(parsed) && parsed >= 1 ? parsed : 1;
}

function AdminAccessDenied() {
  return (
    <Card padding="lg" className="space-y-5">
      <Alert tone="error" title="Acceso denegado.">
        No tenés permisos de administrador para ver los proyectos.
      </Alert>
      <div>
        <Button href={ROUTES.home} variant="outline">
          Volver al inicio
        </Button>
      </div>
    </Card>
  );
}

function ProjectsSkeleton() {
  return (
    <div className="animate-pulse space-y-10">
      <div className="space-y-3">
        <div className="h-10 w-56 rounded bg-line" />
        <div className="h-5 w-full max-w-md rounded bg-line-soft" />
      </div>
      <div className="space-y-4">
        <div className="h-11 w-full max-w-[360px] rounded bg-line-soft" />
        <div className="h-11 w-full max-w-xl rounded bg-line-soft" />
        <Card className="h-80 bg-brand-wash/40" />
      </div>
    </div>
  );
}

async function ProjectsContent({ searchParams }: PageProps) {
  const [params, session] = await Promise.all([searchParams, getSession()]);

  if (session.status === "unavailable") {
    return <ServerErrorState compact title="No pudimos cargar los proyectos" />;
  }
  if (session.status === "unauthenticated") {
    redirect(buildExpiredSessionLoginUrl(ROUTES.adminProjects));
  }
  if (!session.user.roles.includes("admin")) {
    return <AdminAccessDenied />;
  }

  const page = parsePositivePage(params.page);
  const filters = {
    search: params.search?.trim() ?? "",
    status: parseStatus(params.status),
    visibility: parseVisibility(params.visibility),
    order: parseOrder(params.order),
  };

  let result: PaginatedAdminProjects | null = null;
  let errorStatus: number | null = null;

  try {
    result = await getAdminProjects({ ...filters, page, limit: PAGE_SIZE });
  } catch (err) {
    unstable_rethrow(err);
    errorStatus = err instanceof ApiError ? err.status : 503;
  }
  
  if (errorStatus === 401) {
    redirect(buildExpiredSessionLoginUrl(ROUTES.adminProjects));
  }
  if (errorStatus === 403) {
    return <AdminAccessDenied />;
  }
  if (!result) {
    return <ServerErrorState compact title="No pudimos cargar los proyectos" />;
  }

  if (page > 1 && result.data.length === 0) {
    redirect(buildAdminProjectsUrl(filters));
  }

  return <ProjectsManagementClient result={result} />;
}

export default function AdminProjectsPage({ searchParams }: PageProps) {
  return (
    <Suspense fallback={<ProjectsSkeleton />}>
      <ProjectsContent searchParams={searchParams} />
    </Suspense>
  );
}