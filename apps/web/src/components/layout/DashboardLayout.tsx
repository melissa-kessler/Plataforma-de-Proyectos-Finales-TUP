import type { ReactNode } from "react";
import { Container } from "./Container";

/** Barra lateral + contenido: paneles Docente y Administrador. Va dentro de <SiteLayout> (que aporta <main>). */
export function DashboardLayout({ sidebar, children }: { sidebar: ReactNode; children: ReactNode }) {
  return (
    <Container className="flex flex-wrap items-start gap-9 pt-10 pb-18">
      <aside className="flex w-full shrink-0 flex-col gap-1.5 lg:w-[260px]">{sidebar}</aside>
      <div className="min-w-0 flex-[1_1_700px]">{children}</div>
    </Container>
  );
}
