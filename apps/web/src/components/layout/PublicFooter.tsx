import { ROUTES, SITE } from "@/constants";
import { Footer } from "./Footer";

/** Pie del sitio público con los textos de SITE y los enlaces principales. */
export function PublicFooter() {
  return (
    <Footer
      brand={SITE.brand}
      description={SITE.footerDescription}
      legal={SITE.institution}
      columns={[
        {
          title: "Explorar",
          links: [
            { label: "Proyectos", href: ROUTES.projects },
            { label: "Estudiantes", href: ROUTES.students },
          ],
        },
        {
          title: "Acceso",
          links: [
            { label: "Ingresar", href: ROUTES.login },
            { label: "Panel docente", href: ROUTES.teacherPanel },
          ],
        },
      ]}
    />
  );
}
