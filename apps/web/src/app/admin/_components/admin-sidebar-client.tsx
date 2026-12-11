"use client";

import { usePathname } from "next/navigation";
import { Alert, SidebarItem, SidebarMenu } from "@/components";
import { ADMIN_MENU, ROUTES } from "@/constants";

export function AdminSidebarClient({ pendingCount }: { pendingCount?: number }) {
  const pathname = usePathname();
  const isUsersActive =
    pathname === ROUTES.adminUsers ||
    pathname.startsWith(`${ROUTES.adminUsers}/`);

  return (
    <SidebarMenu label="Panel de administración">
      {ADMIN_MENU.map((item) => {
        if (item === "Usuarios") {
          return (
            <SidebarItem
              key={item}
              label={item}
              href={ROUTES.adminUsers}
              active={isUsersActive}
              badge={
                pendingCount !== undefined && pendingCount > 0
                  ? pendingCount
                  : undefined
              }
            />
          );
        }

        // TODO: habilitar navegación cuando se implementen Resumen, Proyectos, Logs y Configuración.
        return (
          <div key={item} inert className="opacity-55" title="Próximamente">
            <SidebarItem label={item} />
          </div>
        );
      })}

      <Alert tone="note" title="Rol administrador." className="mt-5">
        Gestionás cuentas y roles, moderás el catálogo, configurás la plataforma
        y auditás los logs. Los dictámenes de proyectos los hace cada docente.
      </Alert>
    </SidebarMenu>
  );
}
