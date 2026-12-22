import { Suspense } from "react";
import { unstable_rethrow } from "next/navigation";
import { Navbar, TopBar } from "@/components";
import { ROUTES } from "@/constants";
import { getCurrentUser } from "@/lib/auth/dal";
import { getUnreadNotificationsCount } from "@/lib/notifications/api";
import { DashboardHeaderClient } from "./dashboard-header-client";
import { resolvePrimaryUserRole } from "./roles";

function DashboardHeaderFallback() {
  return (
    <>
      <TopBar
        tone="brand"
        text="Panel · Plataforma de Proyectos Finales"
        links={[{ label: "Ver sitio público ↗", href: ROUTES.home }]}
      />
      <Navbar links={[]} />
    </>
  );
}

async function DashboardHeaderContent() {
  const user = await getCurrentUser();

  if (!user) {
    return <DashboardHeaderFallback />;
  }

  let initialUnreadCount = 0;
  try {
    const result = await getUnreadNotificationsCount();
    initialUnreadCount = result.count;
  } catch (err) {
    unstable_rethrow(err);
    initialUnreadCount = 0;
  }

  const fullName = `${user.firstName} ${user.lastName}`.trim() || user.email;
  const primaryRole = resolvePrimaryUserRole(user.roles);

  return (
    <DashboardHeaderClient
      name={fullName}
      primaryRole={primaryRole}
      initialUnreadCount={initialUnreadCount}
    />
  );
}

export function DashboardHeader() {
  return (
    <Suspense fallback={<DashboardHeaderFallback />}>
      <DashboardHeaderContent />
    </Suspense>
  );
}
