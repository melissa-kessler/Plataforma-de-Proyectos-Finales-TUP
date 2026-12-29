"use client";

import { usePathname } from "next/navigation";
import { Alert, SidebarItem, SidebarMenu } from "@/components";
import { ADMIN_MENU, ROUTES } from "@/constants";
import type { UserRole } from "@/lib/auth/types";
import { formatAssignedRoles, resolvePrimaryUserRole } from "./roles";

const ROLE_NOTE_BODY: Record<UserRole, string> = {
  admin:
    "Gestionás cuentas y roles, moderás el catálogo, configurás la plataforma y auditás los logs. Los dictámenes de proyectos los hace cada docente.",
  professor:
    "Revisás los proyectos finales que te asignan y emitís dictámenes académicos.",
  student:
    "Gestionás tu perfil público y cargás tus proyectos finales para que los revise un docente.",
};

const ROLE_NOTE_TITLE: Record<UserRole, string> = {
  admin: "Rol administrador.",
  professor: "Rol docente.",
  student: "Rol alumno.",
};

function DisabledSidebarItem({ label }: { label: string }) {
  return (
    <div inert className="opacity-55" title="Próximamente">
      <SidebarItem label={label} />
    </div>
  );
}

export function DashboardSidebarClient({
  roles,
  pendingCount,
}: {
  roles: UserRole[];
  pendingCount?: number;
}) {
  const pathname = usePathname();
  const primaryRole = resolvePrimaryUserRole(roles);
  const isAdmin = roles.includes("admin");
  const isProfessor = roles.includes("professor");
  const isStudent = roles.includes("student");

  const isDashboardActive =
    pathname === ROUTES.dashboard ||
    pathname.startsWith(`${ROUTES.dashboard}/`);
  const isUsersActive =
    pathname === ROUTES.adminUsers ||
    pathname.startsWith(`${ROUTES.adminUsers}/`);
  const isProjectsActive =
    pathname === ROUTES.adminProjects ||
    pathname.startsWith(`${ROUTES.adminProjects}/`);
  const isLogsActive =
    pathname === ROUTES.adminLogs ||
    pathname.startsWith(`${ROUTES.adminLogs}/`);
  const isProfileActive = pathname === ROUTES.profile;
  const isReviewActive =
    pathname === ROUTES.teacherPanel ||
    pathname.startsWith(`${ROUTES.teacherPanel}/`);
  const isNewProjectActive = pathname === ROUTES.newProject;
  const isMyProjectsActive =
    !isNewProjectActive &&
    (pathname === ROUTES.myProjects ||
      pathname.startsWith(`${ROUTES.myProjects}/`));

  const noteTitle =
    roles.length > 1
      ? `Roles: ${formatAssignedRoles(roles)}.`
      : ROLE_NOTE_TITLE[primaryRole];

  return (
    <SidebarMenu label="Panel de navegación">
      <SidebarItem
        label="Resumen"
        href={ROUTES.dashboard}
        active={isDashboardActive}
      />

      {isAdmin &&
        ADMIN_MENU.filter((item) => item !== "Resumen").map((item) => {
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
          if (item === "Proyectos") {
            return (
              <SidebarItem
                key={item}
                label={item}
                href={ROUTES.adminProjects}
                active={isProjectsActive}
              />
            );
          }
          if (item === "Logs") {
            return (
              <SidebarItem
                key={item}
                label={item}
                href={ROUTES.adminLogs}
                active={isLogsActive}
              />
            );
          }
          return <DisabledSidebarItem key={item} label={item} />;
        })}

      {isProfessor && (
        <>
          <SidebarItem
            label="Proyectos asignados"
            href={ROUTES.teacherPanel}
            active={isReviewActive}
          />
          <DisabledSidebarItem label="Estudiantes" />
        </>
      )}

      {isStudent && (
        <>
          <SidebarItem
            label="Mi perfil"
            href={ROUTES.profile}
            active={isProfileActive}
          />
          <SidebarItem
            label="Mis proyectos"
            href={ROUTES.myProjects}
            active={isMyProjectsActive}
          />
          <SidebarItem
            label="Cargar proyecto"
            href={ROUTES.newProject}
            active={isNewProjectActive}
          />
        </>
      )}

      {roles.length > 0 && (
        <Alert tone="note" title={noteTitle} className="mt-5">
          {ROLE_NOTE_BODY[primaryRole]}
        </Alert>
      )}
    </SidebarMenu>
  );
}
