import { Button, Card, EmptyState, ProjectCard } from "@/components";
import { ROUTES } from "@/constants";
import {
  mapPublicCardToProjectSummary,
  type PublicProjectCard,
} from "@/lib/api/projects";

export type ProfileProjectsSectionProps = {
  projects: PublicProjectCard[];
  emptyTitle?: string;
  emptyDescription: string;
  showTalentCta?: boolean;
};

export function ProfileProjectsSection({
  projects,
  emptyTitle = "Sin proyectos aprobados",
  emptyDescription,
  showTalentCta = false,
}: ProfileProjectsSectionProps) {
  const summaries = projects.map(mapPublicCardToProjectSummary);
  const count = summaries.length;

  return (
    <section className="space-y-5">
      <div className="flex flex-wrap items-baseline justify-between gap-3">
        <h2 className="text-[28px] leading-tight font-bold tracking-[-0.4px] text-ink">
          Proyectos aprobados
        </h2>
        {count > 0 && (
          <span className="text-sm font-medium text-ink-muted">
            {count === 1 ? "1 proyecto público" : `${count} proyectos públicos`}
          </span>
        )}
      </div>

      {count > 0 ? (
        <div className="flex flex-col gap-5">
          {summaries.map((project) => (
            <ProjectCard key={project.id} project={project} variant="row" />
          ))}
        </div>
      ) : (
        <EmptyState title={emptyTitle}>{emptyDescription}</EmptyState>
      )}

      {showTalentCta && (
        <Card
          tone="tint"
          padding="md"
          className="flex flex-wrap items-center justify-between gap-4"
        >
          <div className="space-y-1">
            <h3 className="text-lg font-bold text-ink">
              ¿Buscás incorporar talento?
            </h3>
            <p className="text-sm text-ink-muted">
              Escribile directamente o explorá más perfiles de la tecnicatura.
            </p>
          </div>
          <Button href={ROUTES.projects}>Explorar proyectos</Button>
        </Card>
      )}
    </section>
  );
}
