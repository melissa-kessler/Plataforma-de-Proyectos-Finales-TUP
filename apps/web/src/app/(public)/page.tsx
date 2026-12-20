import { Suspense } from "react";
import type { Metadata } from "next";
import {
  BriefcaseIcon,
  Button,
  Card,
  Chip,
  CodeIcon,
  Container,
  GlobeIcon,
  Hero,
  IconBadge,
  NumberBadge,
  ProjectCard,
  ProjectGrid,
  SectionHeading,
  ShieldCheckIcon,
  type ProjectSummary,
} from "@/components";
import { ROUTES } from "@/constants";
import { getLatestPublicProjects } from "@/lib/api/projects";

export const metadata: Metadata = {
  title: "Proyectos Finales TUP UTN.BA",
  description:
    "Los trabajos finales de la Tecnicatura Universitaria en Programación, validados por docentes.",
};

/* ───────────── Contenido de la landing ───────────── */

const FEATURES = [
  { icon: <ShieldCheckIcon />, title: "Validado por docentes", text: "Cada proyecto se aprueba antes de publicarse." },
  { icon: <GlobeIcon />, title: "Portafolio público", text: "Visible para cualquier persona, sin registrarse." },
  { icon: <CodeIcon />, title: "Código en GitHub", text: "Enlaces a repositorios y demos en producción." },
  { icon: <BriefcaseIcon />, title: "Pensado para empresas", text: "Proyectos navegables para búsquedas laborales." },
];

const STEPS = [
  {
    title: "El estudiante carga su proyecto",
    text: "Completa la ficha con descripción, tecnologías, imágenes y enlaces, y declara que tiene autorización sobre el código y la autoría.",
  },
  {
    title: "Un docente lo revisa",
    text: "El docente asignado valida el contenido y dictamina: aprueba, observa con comentarios o rechaza. Te avisamos en cada paso.",
  },
  {
    title: "El proyecto se hace público",
    text: "Aparece en el catálogo y en el perfil del estudiante, listo para compartir con empresas.",
  },
];

/* ───────────── Sección dinámica de últimos proyectos ───────────── */

async function LatestProjectsList() {
  let projects: ProjectSummary[] = [];
  let hasError = false;

  try {
    projects = await getLatestPublicProjects();
  } catch {
    hasError = true;
  }

  if (hasError) {
    return (
      <div className="mt-10 rounded-2xl border border-line-soft bg-white p-10 text-center">
        <p className="text-base font-semibold">
          No pudimos cargar los proyectos recientes en este momento
        </p>
        <p className="mt-1 text-sm text-ink-muted">
          Podés explorar el catálogo completo desde el botón superior.
        </p>
      </div>
    );
  }

  if (projects.length === 0) {
    return (
      <div className="mt-10 rounded-2xl border border-line-soft bg-white p-10 text-center">
        <p className="text-base font-semibold">Aún no hay proyectos publicados</p>
        <p className="mt-1 text-sm text-ink-muted">
          Cuando el equipo docente apruebe los primeros trabajos finales, aparecerán acá.
        </p>
      </div>
    );
  }

  return (
    <ProjectGrid columns={3} className="mt-10">
      {projects.map((p) => (
        <ProjectCard key={p.id} project={p} variant="featured" />
      ))}
    </ProjectGrid>
  );
}

function LatestProjectsSkeleton() {
  return (
    <div className="mt-10 grid grid-cols-1 gap-7 md:grid-cols-2 lg:grid-cols-3">
      {[1, 2, 3].map((n) => (
        <div
          key={n}
          className="h-80 animate-pulse rounded-2xl border border-line-soft bg-brand-wash/60"
        />
      ))}
    </div>
  );
}

/* ───────────── Página ───────────── */

export default function HomePage() {
  return (
    <>
      <Hero
        size="lg"
        breadcrumb={[
          { label: "Inicio", href: "https://sceu.frba.utn.edu.ar/" },
          { label: "Proyectos Finales" },
        ]}
        badges={
          <Chip variant="onHero" size="lg" className="px-4 py-2 text-base">
            Portafolio institucional
          </Chip>
        }
        title="Proyectos Finales TUP"
        description="Los trabajos finales de la Tecnicatura Universitaria en Programación, validados por docentes y abiertos a todos."
        actions={
          <>
            <Button
              href={ROUTES.projects}
              variant="white"
              size="lg"
              rightIcon={<span aria-hidden="true">↗</span>}
            >
              Explorar proyectos
            </Button>
            <Button href={ROUTES.login} variant="ghost" size="lg">
              Publicar mi proyecto
            </Button>
          </>
        }
      />

      {/* Características */}
      <section className="border-b border-line-soft">
        <Container className="grid grid-cols-1 gap-8 py-10 sm:grid-cols-2 lg:grid-cols-4">
          {FEATURES.map((f) => (
            <div key={f.title} className="flex items-start gap-4">
              <IconBadge>{f.icon}</IconBadge>
              <div>
                <h3 className="text-xl font-semibold">{f.title}</h3>
                <p className="mt-1 text-base leading-normal text-ink-muted">
                  {f.text}
                </p>
              </div>
            </div>
          ))}
        </Container>
      </section>

      {/* Últimos proyectos */}
      <section>
        <Container className="py-18">
          <SectionHeading
            eyebrow="PROYECTOS APROBADOS"
            title="Últimos trabajos publicados"
            action={
              <Button
                href={ROUTES.projects}
                variant="outline"
                rightIcon={<span aria-hidden="true">↗</span>}
              >
                Ver todos los proyectos
              </Button>
            }
          />
          <Suspense fallback={<LatestProjectsSkeleton />}>
            <LatestProjectsList />
          </Suspense>
        </Container>
      </section>

      {/* Cómo funciona */}
      <section className="bg-brand-wash">
        <Container className="py-18">
          <SectionHeading
            eyebrow="CÓMO FUNCIONA"
            title="Del repositorio al portafolio público"
          />
          <div className="mt-10 grid grid-cols-1 gap-7 md:grid-cols-3">
            {STEPS.map((s, i) => (
              <Card key={s.title} className="p-8">
                <NumberBadge n={i + 1} size="lg" />
                <h3 className="mt-5 text-[22px] font-bold">{s.title}</h3>
                <p className="mt-2 text-base leading-[1.55] text-ink-muted">
                  {s.text}
                </p>
              </Card>
            ))}
          </div>
        </Container>
      </section>

      {/* Llamados a la acción por rol */}
      <section>
        <Container className="grid grid-cols-1 gap-7 pt-18 pb-20 md:grid-cols-2">
          <div className="rounded-panel bg-hero p-11 text-white">
            <h2 className="text-[28px] font-bold tracking-[-0.4px]">
              Para estudiantes
            </h2>
            <p className="mt-3 mb-7 text-lg leading-[1.55] text-white/90">
              Cargá tu trabajo final con su descripción, tecnologías, imágenes y
              enlaces a GitHub. Un docente lo revisa antes de que se publique.
            </p>
            <Button href={ROUTES.login} variant="white">
              Ingresar o registrarme
            </Button>
          </div>
          <div className="rounded-panel border border-line bg-brand-wash p-11">
            <h2 className="text-[28px] font-bold tracking-[-0.4px]">
              Para docentes
            </h2>
            <p className="mt-3 mb-7 text-lg leading-[1.55] text-ink-muted">
              Revisá los proyectos que te asignaron, verificá autoría y
              autorización de código, y aprobá, observá o rechazá cada uno.
            </p>
            <Button href={ROUTES.teacherPanel}>Ir al panel docente</Button>
          </div>
        </Container>
      </section>
    </>
  );
}