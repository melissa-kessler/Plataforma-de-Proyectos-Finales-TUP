import type { ReactNode } from "react";

/**
 * Estructura base de página: TopBar + Navbar + contenido + Footer.
 * El contenido va dentro de <main>, no agregues otro <main> en las páginas.
 */
export function SiteLayout({
  topBar,
  header,
  footer,
  children,
}: {
  topBar?: ReactNode;
  header?: ReactNode;
  footer?: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className="flex min-h-screen flex-col bg-white">
      {topBar}
      {header}
      <main className="flex-1">{children}</main>
      {footer}
    </div>
  );
}
