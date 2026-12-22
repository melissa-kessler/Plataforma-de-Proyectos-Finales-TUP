"use client";

import { usePathname } from "next/navigation";
import { NAV_LINKS, ROUTES, TOP_BAR_LINKS, SITE } from "@/constants";
import { Button } from "@/components/ui/Button";
import { Navbar } from "./Navbar";
import { TopBar } from "./TopBar";

/**
 * Encabezado del sitio público: franja institucional + navbar con el enlace activo
 * según la URL + botón "Ingresar". Es "use client" porque lee la ruta actual.
 */
export function PublicHeader() {
  const pathname = usePathname();
  const links = NAV_LINKS.publico.map((l) => ({
    ...l,
    active: l.href === ROUTES.home ? pathname === l.href : pathname.startsWith(l.href),
  }));

  return (
    <>
      <TopBar text={SITE.topBarText} links={[...TOP_BAR_LINKS]} />
      <Navbar links={links}>
        <Button href={ROUTES.login} size="sm" className="px-4 sm:px-[22px]">
          Ingresar
        </Button>
      </Navbar>
    </>
  );
}
