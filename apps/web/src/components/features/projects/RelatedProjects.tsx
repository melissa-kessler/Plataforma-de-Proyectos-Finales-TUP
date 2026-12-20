import { ROUTES } from "@/constants";
import { Button } from "@/components/ui/Button";
import { Container } from "@/components/layout/Container";
import { SectionHeading } from "@/components/layout/SectionHeading";
import { ProjectCard } from "./ProjectCard";
import { ProjectGrid } from "./ProjectGrid";
import type { ProjectSummary } from "./types";

/** Sección "Más proyectos" al pie de la ficha. No se muestra si no hay proyectos. */
export function RelatedProjects({ projects }: { projects: ProjectSummary[] }) {
  if (projects.length === 0) return null;
  return (
    <section className="bg-brand-wash py-14">
      <Container>
        <SectionHeading
          size="md"
          title="Más proyectos"
          action={
            <Button href={ROUTES.projects} variant="outline">
              Volver al catálogo
            </Button>
          }
        />
        <ProjectGrid className="mt-8">
          {projects.map((p) => (
            <ProjectCard key={p.id} project={p} variant="compact" />
          ))}
        </ProjectGrid>
      </Container>
    </section>
  );
}
