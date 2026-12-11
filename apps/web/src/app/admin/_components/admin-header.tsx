import { Suspense } from "react";
import { Navbar, TopBar } from "@/components";
import { ROUTES } from "@/constants";
import { getCurrentUser } from "@/lib/auth/dal";
import { AdminHeaderClient } from "./admin-header-client";

function AdminHeaderFallback() {
  return (
    <>
      <TopBar
        tone="dark"
        text="Panel de administración · Gestión general de la plataforma"
        links={[{ label: "Ver sitio público ↗", href: ROUTES.home }]}
      />
      <Navbar links={[]} />
    </>
  );
}

async function AdminHeaderContent() {
  const user = await getCurrentUser();

  if (!user) {
    return <AdminHeaderFallback />;
  }

  const fullName = `${user.firstName} ${user.lastName}`.trim() || user.email;

  return <AdminHeaderClient name={fullName} />;
}

export function AdminHeader() {
  return (
    <Suspense fallback={<AdminHeaderFallback />}>
      <AdminHeaderContent />
    </Suspense>
  );
}
