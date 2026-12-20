import type { ReactNode } from "react";
import { PublicFooter, SiteLayout } from "@/components";
import { SiteHeader } from "@/app/_components/site-header";

/**
 * Layout compartido por las páginas públicas (inicio, catálogo, detalle, perfiles).
 * "(public)" es un grupo de rutas: la carpeta NO aparece en la URL.
 */
export default function PublicLayout({ children }: { children: ReactNode }) {
  return (
    <SiteLayout header={<SiteHeader />} footer={<PublicFooter />}>
      {children}
    </SiteLayout>
  );
}
