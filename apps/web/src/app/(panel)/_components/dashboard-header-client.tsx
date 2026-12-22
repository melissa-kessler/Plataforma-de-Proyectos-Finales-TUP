"use client";

import { useTransition } from "react";
import { signOutAction } from "@/actions/auth";
import { NotificationsBell } from "@/app/_components/notifications-bell";
import { Navbar, TopBar, UserMenu } from "@/components";
import { ROUTES } from "@/constants";
import type { UserRole } from "@/lib/auth/types";

const TOP_BAR_BY_ROLE: Record<
  UserRole,
  { tone: "dark" | "brand"; text: string }
> = {
  admin: {
    tone: "dark",
    text: "Panel de administración · Gestión general de la plataforma",
  },
  professor: {
    tone: "brand",
    text: "Panel docente · Revisión de proyectos finales",
  },
  student: {
    tone: "brand",
    text: "Panel de estudiante · Tus proyectos finales",
  },
};

export function DashboardHeaderClient({
  name,
  primaryRole,
  initialUnreadCount,
}: {
  name: string;
  primaryRole: UserRole;
  initialUnreadCount: number;
}) {
  const [isPending, startTransition] = useTransition();
  const topBar = TOP_BAR_BY_ROLE[primaryRole];

  const handleLogout = () => {
    if (isPending) return;
    startTransition(async () => {
      await signOutAction();
    });
  };

  return (
    <>
      <TopBar
        tone={topBar.tone}
        text={topBar.text}
        links={[{ label: "Ver sitio público ↗", href: ROUTES.home }]}
      />
      <Navbar links={[]}>
        <div className="flex items-center gap-2 sm:gap-4">
          <NotificationsBell initialUnreadCount={initialUnreadCount} />
          <UserMenu name={name} onLogout={handleLogout} />
        </div>
      </Navbar>
    </>
  );
}
