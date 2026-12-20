import { Suspense } from "react";
import { unstable_rethrow } from "next/navigation";
import { SidebarItem, SidebarMenu } from "@/components";
import { ROUTES } from "@/constants";
import { getCurrentUser } from "@/lib/auth/dal";
import { getPendingUsers } from "@/lib/users/api";
import { DashboardSidebarClient } from "./dashboard-sidebar-client";

function DashboardSidebarFallback() {
  return (
    <SidebarMenu label="Panel de navegación">
      <SidebarItem label="Resumen" href={ROUTES.dashboard} />
    </SidebarMenu>
  );
}

async function DashboardSidebarContent() {
  const user = await getCurrentUser();
  const roles = user?.roles ?? [];
  let pendingCount: number | undefined;

  if (roles.includes("admin")) {
    try {
      const pending = await getPendingUsers({ page: 1, limit: 1 });
      pendingCount = pending.meta.total;
    } catch (err) {
      unstable_rethrow(err);
      pendingCount = undefined;
    }
  }

  return <DashboardSidebarClient roles={roles} pendingCount={pendingCount} />;
}

export function DashboardSidebar() {
  return (
    <Suspense fallback={<DashboardSidebarFallback />}>
      <DashboardSidebarContent />
    </Suspense>
  );
}
