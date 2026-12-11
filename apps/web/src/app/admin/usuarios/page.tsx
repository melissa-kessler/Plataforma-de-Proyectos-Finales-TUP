import { Suspense } from "react";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Alert, Button, Card } from "@/components";
import { ROUTES } from "@/constants";
import { ApiError } from "@/lib/api/server-client";
import { getCurrentUser } from "@/lib/auth/dal";
import {
  getAdminUsersPageData,
  type AdminUsersPageData,
} from "@/lib/users/api";
import { UsersManagementClient } from "./_components/users-management-client";

export const metadata: Metadata = {
  title: "Gestión de usuarios",
};

type PageProps = {
  searchParams: Promise<{ page?: string; pendingPage?: string }>;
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
  const [{ page: rawPage, pendingPage: rawPendingPage }, currentUser] =
    await Promise.all([searchParams, getCurrentUser()]);

  if (!currentUser) {
    redirect(`${ROUTES.login}?next=${ROUTES.adminUsers}`);
  }

  if (!currentUser.roles.includes("admin")) {
    return <AdminAccessDenied />;
  }

  const page = parsePositivePage(rawPage);
  const pendingPage = parsePositivePage(rawPendingPage);

  let data: AdminUsersPageData | null = null;
  let errorStatus: number | null = null;
  let errorMessage: string | null = null;

  try {
    data = await getAdminUsersPageData({ page, pendingPage });
  } catch (err) {
    if (err instanceof ApiError) {
      errorStatus = err.status;
      errorMessage = err.message;
    } else {
      throw err;
    }
  }

  if (errorStatus === 401) {
    redirect(`${ROUTES.login}?next=${ROUTES.adminUsers}`);
  }

  if (errorStatus === 403) {
    return <AdminAccessDenied />;
  }

  if (!data) {
    return (
      <Card padding="lg" className="space-y-4">
        <Alert tone="error" title="No se pudieron cargar los usuarios.">
          {errorMessage ?? "Error inesperado en el servidor."}
        </Alert>
      </Card>
    );
  }

  return (
    <UsersManagementClient
      pendingResult={data.pendingResult}
      usersResult={data.usersResult}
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
