import { Suspense } from "react";
import { Alert, SidebarItem, SidebarMenu } from "@/components";
import { ADMIN_MENU, ROUTES } from "@/constants";
import { getCurrentUser } from "@/lib/auth/dal";
import { getPendingUsers } from "@/lib/users/api";
import { AdminSidebarClient } from "./admin-sidebar-client";

function AdminSidebarFallback() {
  return (
    <SidebarMenu label="Panel de administración">
      {ADMIN_MENU.map((item) =>
        item === "Usuarios" ? (
          <SidebarItem key={item} label={item} href={ROUTES.adminUsers} />
        ) : (
          <div key={item} inert className="opacity-55" title="Próximamente">
            <SidebarItem label={item} />
          </div>
        ),
      )}

      <Alert tone="note" title="Rol administrador." className="mt-5">
        Gestionás cuentas y roles, moderás el catálogo, configurás la plataforma
        y auditás los logs. Los dictámenes de proyectos los hace cada docente.
      </Alert>
    </SidebarMenu>
  );
}

async function AdminSidebarContent() {
  const user = await getCurrentUser();
  let pendingCount: number | undefined;

  if (user?.roles.includes("admin")) {
    try {
      const pending = await getPendingUsers({ page: 1, limit: 1 });
      pendingCount = pending.meta.total;
    } catch {
      pendingCount = undefined;
    }
  }

  return <AdminSidebarClient pendingCount={pendingCount} />;
}

export function AdminSidebar() {
  return (
    <Suspense fallback={<AdminSidebarFallback />}>
      <AdminSidebarContent />
    </Suspense>
  );
}
