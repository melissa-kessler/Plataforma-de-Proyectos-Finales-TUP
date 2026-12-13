"use client";

import { useTransition } from "react";
import { signOutAction } from "@/actions/auth";
import { Navbar, TopBar, UserMenu } from "@/components";
import { ROUTES } from "@/constants";

export function AdminHeaderClient({ name }: { name: string }) {
  const [isPending, startTransition] = useTransition();

  const handleLogout = () => {
    if (isPending) return;
    startTransition(async () => {
      await signOutAction();
    });
  };

  return (
    <>
      <TopBar
        tone="dark"
        text="Panel de administración · Gestión general de la plataforma"
        links={[{ label: "Ver sitio público ↗", href: ROUTES.home }]}
      />
      <Navbar links={[]}>
        <UserMenu name={name} onLogout={handleLogout} />
      </Navbar>
    </>
  );
}
