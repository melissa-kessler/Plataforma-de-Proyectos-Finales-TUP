import { ROUTES } from "@/constants";
import { Alert } from "@/components/ui/Alert";
import { Card } from "@/components/ui/Card";
import { Chip } from "@/components/ui/Chip";
import { CheckList } from "@/components/ui/CheckList";
import { CheckIcon } from "@/components/ui/icons";
import { Container } from "@/components/layout/Container";
import { Hero } from "@/components/layout/Hero";
import { ProjectGallery } from "./ProjectGallery";
import { ProjectLinks } from "./ProjectLinks";
import { TeamList } from "./TeamList";
import { TechChips } from "./TechChips";
import type { ProjectDetailData } from "./detail-types";

const H2 = "mb-4 text-[26px] font-bold tracking-[-0.4px]";

/** Pantalla pública de detalle de un proyecto aprobado (sin la sección "Más proyectos"). */
export function ProjectDetail({ project }: { project: ProjectDetailData }) {
  const { title, description, year, category, techs, images, demoUrl, repoUrl, team, tutor, features } = project;

  const facts = [
    { label: "Año", value: String(year) },
    category ? { label: "Categoría", value: category } : null,
    tutor ? { label: "Docente tutor", value: tutor } : null,
  ].filter((f): f is { label: string; value: string } => f !== null);

  return (
    <>
      <Hero
        size="sm"
        breadcrumb={[
          { label: "Inicio", href: ROUTES.home },
          { label: "Proyectos", href: ROUTES.projects },
          { label: title },
        ]}
        badges={
          <>
            <Chip variant="onHero" size="lg">Promoción {year}</Chip>
            <Chip variant="solid" size="lg" className="inline-flex items-center gap-1.5">
              <CheckIcon className="size-3.5" aria-hidden="true" /> Aprobado por docentes
            </Chip>
          </>
        }
        title={title}
      />

      <Container className="flex flex-wrap items-start gap-12 pt-12 pb-18">
        <div className="min-w-0 flex-[1_1_620px]">
          <ProjectGallery images={images} />

          <section className="mt-12">
            <h2 className={H2}>Descripción</h2>
            <p className="text-[17px] leading-[1.7] whitespace-pre-line text-ink-nav">{description}</p>
          </section>

          {features && features.length > 0 && (
            <section className="mt-12">
              <h2 className={H2}>Funcionalidades principales</h2>
              <CheckList items={features} />
            </section>
          )}

          {techs.length > 0 && (
            <section className="mt-12">
              <h2 className={H2}>Tecnologías utilizadas</h2>
              <TechChips techs={techs} size="md" />
            </section>
          )}
        </div>

        <aside className="flex w-full min-w-0 flex-col gap-5 lg:w-[380px]">
          <ProjectLinks demoUrl={demoUrl} repoUrl={repoUrl} />

          {team.length > 0 && (
            <Card padding="md">
              <h2 className="mb-4 text-xl font-bold">Equipo</h2>
              <TeamList members={team} />
            </Card>
          )}

          <Card padding="md">
            <h2 className="mb-3 text-xl font-bold">Ficha del proyecto</h2>
            <dl className="m-0 flex flex-col">
              {facts.map((f) => (
                <div key={f.label} className="flex justify-between gap-4 border-b border-line py-2.5 last:border-b-0">
                  <dt className="text-[15px] text-ink-muted">{f.label}</dt>
                  <dd className="m-0 text-right text-[15px] font-semibold">{f.value}</dd>
                </div>
              ))}
            </dl>
          </Card>

          <Alert tone="note" size="sm">
            <strong>Publicación autorizada.</strong> Los autores declararon contar con autorización sobre el código y la
            autoría de este trabajo.
          </Alert>
        </aside>
      </Container>
    </>
  );
}
