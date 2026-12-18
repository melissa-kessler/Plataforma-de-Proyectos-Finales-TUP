import { Suspense } from "react";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Card } from "@/components";
import { ROUTES } from "@/constants";
import { buildExpiredSessionLoginUrl, getSession } from "@/lib/auth/dal";
import { ServerErrorState } from "@/app/_components/server-error-state";
import { resolvePrimaryUserRole } from "@/app/(panel)/_components/roles";
import { AdminDashboardView } from "./_components/admin-dashboard-view";
import { RoleDashboardPlaceholder } from "./_components/role-dashboard-placeholder";

export const metadata: Metadata = {
  title: "Resumen",
};

function DashboardSkeleton() {
  return (
    <div className="animate-pulse space-y-10">
      <div className="space-y-3">
        <div className="h-10 w-56 rounded bg-line" />
        <div className="h-5 w-80 rounded bg-line-soft" />
      </div>
      <div className="grid grid-cols-2 gap-5 lg:grid-cols-4">
        {[1, 2, 3, 4].map((n) => (
          <Card key={n} className="h-28 bg-brand-wash/40" />
        ))}
      </div>
      <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
        {[1, 2, 3].map((n) => (
          <Card key={n} className="h-40 bg-brand-wash/40" />
        ))}
      </div>
      <Card className="h-24 bg-brand-wash/40" />
    </div>
  );
}

async function DashboardContent() {
  const session = await getSession();

  if (session.status === "unavailable") {
    return <ServerErrorState compact title="No pudimos cargar el panel" />;
  }

  if (session.status === "unauthenticated") {
    redirect(buildExpiredSessionLoginUrl(ROUTES.dashboard));
  }

  const currentUser = session.user;
  const primaryRole = resolvePrimaryUserRole(currentUser.roles);

  if (primaryRole === "admin") {
    return <AdminDashboardView />;
  }

  return (
    <RoleDashboardPlaceholder
      role={primaryRole}
      firstName={currentUser.firstName}
    />
  );
}

export default function DashboardPage() {
  return (
    <Suspense fallback={<DashboardSkeleton />}>
      <DashboardContent />
    </Suspense>
  );
}
