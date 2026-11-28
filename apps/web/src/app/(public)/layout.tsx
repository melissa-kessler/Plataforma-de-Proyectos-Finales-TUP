import type { ReactNode } from "react";
import { PublicFooter, PublicHeader, SiteLayout } from "@/components";

/**
 * Layout compartido por las páginas públicas (inicio, catálogo, detalle, perfiles).
 * "(public)" es un grupo de rutas: la carpeta NO aparece en la URL.
 */
export default function PublicLayout({ children }: { children: ReactNode }) {
  return (
    <SiteLayout header={<PublicHeader />} footer={<PublicFooter />}>
      {children}
    </SiteLayout>
  );
}
