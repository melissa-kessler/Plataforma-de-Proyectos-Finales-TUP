import { Suspense } from "react";
import type { Metadata } from "next";
import { redirect, unstable_rethrow } from "next/navigation";
import { Alert, Button, Card } from "@/components";
import { ROUTES } from "@/constants";
import { ApiError } from "@/lib/api/server-client";
import { buildExpiredSessionLoginUrl, getSession } from "@/lib/auth/dal";
import {
  getAdminUsersPageData,
  type AdminUsersPageData,
} from "@/lib/users/api";
import { normalizeUserSearch } from "@/lib/users/schemas";
import { ServerErrorState } from "@/app/_components/server-error-state";
import { UsersManagementClient } from "./_components/users-management-client";

export const metadata: Metadata = {
  title: "Gestión de usuarios",
};

type PageProps = {
  searchParams: Promise<{
    page?: string | string[];
    pendingPage?: string | string[];
    search?: string | string[];
    pendingSearch?: string | string[];
  }>;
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
        No tenés permisos de administrador para gestionar usuarios.
      </Alert>
      <div>
        <Button href={ROUTES.home} variant="outline">
          Volver al inicio
        </Button>
      </div>
    </Card>
  );
}

function UsersManagementSkeleton() {
  return (
    <div className="animate-pulse space-y-10">
      <div className="space-y-3">
        <div className="h-10 w-72 rounded bg-line" />
        <div className="h-5 w-full max-w-xl rounded bg-line-soft" />
      </div>
      <div className="space-y-4">
        <div className="h-7 w-56 rounded bg-line" />
        <Card className="h-60 bg-brand-wash/40" />
      </div>
      <div className="space-y-4">
        <div className="h-7 w-40 rounded bg-line" />
        <Card className="h-80 bg-brand-wash/40" />
      </div>
    </div>
  );
}

async function UsersManagementContent({ searchParams }: PageProps) {
  const [params, session] = await Promise.all([searchParams, getSession()]);

  if (session.status === "unavailable") {
    return (
      <ServerErrorState
        compact
        title="No pudimos cargar la gestión de usuarios"
      />
    );
  }

  if (session.status === "unauthenticated") {
    redirect(buildExpiredSessionLoginUrl(ROUTES.adminUsers));
  }

  const currentUser = session.user;

  if (!currentUser.roles.includes("admin")) {
    return <AdminAccessDenied />;
  }

  const page = parsePositivePage(params.page);
  const pendingPage = parsePositivePage(params.pendingPage);
  const activeSearch = normalizeUserSearch(params.search);
  const activePendingSearch = normalizeUserSearch(params.pendingSearch);

  let data: AdminUsersPageData | null = null;
  let errorStatus: number | null = null;

  try {
    data = await getAdminUsersPageData({
      page,
      pendingPage,
      search: activeSearch,
      pendingSearch: activePendingSearch,
    });
  } catch (err) {
    unstable_rethrow(err);
    errorStatus = err instanceof ApiError ? err.status : 503;
  }

  if (errorStatus === 401) {
    redirect(buildExpiredSessionLoginUrl(ROUTES.adminUsers));
  }

  if (errorStatus === 403) {
    return <AdminAccessDenied />;
  }

  if (!data) {
    return <ServerErrorState compact title="No pudimos cargar los usuarios" />;
  }

  return (
    <UsersManagementClient
      pendingResult={data.pendingResult}
      usersResult={data.usersResult}
      totalPendingCount={data.totalPendingCount}
      activeSearch={activeSearch}
      activePendingSearch={activePendingSearch}
      currentUserId={currentUser.id}
      nowMs={data.fetchedAt}
    />
  );
}

export default function AdminUsersPage({ searchParams }: PageProps) {
  return (
    <Suspense fallback={<UsersManagementSkeleton />}>
      <UsersManagementContent searchParams={searchParams} />
    </Suspense>
  );
}
