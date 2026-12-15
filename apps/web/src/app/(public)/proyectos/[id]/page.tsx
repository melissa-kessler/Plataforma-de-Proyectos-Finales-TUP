import { Suspense } from 'react';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { ProjectDetail } from '@/components/features/projects/ProjectDetail';
import { RelatedProjects } from '@/components/features/projects/RelatedProjects';
import type { ProjectSummary } from '@/components/features/projects/types';
import { getLatestPublicProjects, getPublicProject } from '@/lib/api/projects';
import { ProjectDetailSkeleton } from './ProjectDetailSkeleton';
import { ProjectDetailData, Container, EmptyState, Button } from '@/components';
import { ROUTES } from '@/constants';

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const project = await getPublicProject(id).catch(() => null);
  if (!project) return { title: 'Proyecto no encontrado' };
  return { title: project.title, description: project.description.slice(0, 160) };
}

/** "Más proyectos": si falla la API, la sección simplemente no se muestra. */
async function loadRelated(currentId: string): Promise<ProjectSummary[]> {
  try {
    const latest = await getLatestPublicProjects();
    return latest.filter((p) => String(p.id) !== currentId).slice(0, 3);
  } catch {
    return [];
  }
}

async function ProjectDetailContent({ params }: Props) {
  const { id } = await params;
  let project: ProjectDetailData | null = null;
  let hasError = false;
  try {
    project = await getPublicProject(id);
  } catch {
    hasError = true;
  }
  if (hasError) {
    return (
      <Container className="py-24">
        <EmptyState
          title="No pudimos cargar el proyecto"
          action={<Button href={ROUTES.projects}>Volver al catálogo</Button>}
        >
          Ocurrió un problema al conectar con el servidor. Intentá nuevamente en unos instantes.
        </EmptyState>
      </Container>
    );
  }
  if (!project) notFound();
  const related = await loadRelated(id);
  return (
    <>
      <ProjectDetail project={project} />
      <RelatedProjects projects={related} />
    </>
  );
}

export default function ProjectDetailPage({ params }: Props) {
  return (
    <Suspense fallback={<ProjectDetailSkeleton />}>
      <ProjectDetailContent params={params} />
    </Suspense>
  );
}