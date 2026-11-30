"use client";

import { useTransition } from "react";
import { usePathname } from "next/navigation";
import { Navbar, TopBar, UserMenu } from "@/components";
import {
  NAV_LINKS,
  ROUTES,
  SITE,
  TOP_BAR_LINKS,
  type Role,
} from "@/constants";
import { signOutAction } from "@/actions/auth";
import type { UserRole } from "@/lib/auth/types";

function resolvePrimaryRole(roles: UserRole[]): Role {
  if (roles.includes("admin")) return "admin";
  if (roles.includes("professor")) return "docente";
  return "alumno";
}

export function AuthenticatedHeader({
  name,
  roles,
}: {
  name: string;
  roles: UserRole[];
}) {
  const pathname = usePathname();
  const [isPending, startTransition] = useTransition();
  const role = resolvePrimaryRole(roles);

  const topBarLinks = TOP_BAR_LINKS.filter((l) => l.href !== ROUTES.login);
  const roleLinks = NAV_LINKS[role];
  const activeHref =
    roleLinks
      .filter((l) =>
        l.href === ROUTES.home
          ? pathname === l.href
          : pathname === l.href || pathname.startsWith(`${l.href}/`),
      )
      .sort((a, b) => b.href.length - a.href.length)[0]?.href ?? null;
  const links = roleLinks.map((l) => ({ ...l, active: l.href === activeHref }));

  const handleLogout = () => {
    if (isPending) return;
    startTransition(async () => {
      await signOutAction();
    });
  };

  return (
    <>
      <TopBar
        text={SITE.topBarText}
        links={topBarLinks}
        tone={role === "admin" ? "dark" : "brand"}
      />
      <Navbar links={links}>
        <UserMenu name={name} onLogout={handleLogout} />
      </Navbar>
    </>
  );
}
