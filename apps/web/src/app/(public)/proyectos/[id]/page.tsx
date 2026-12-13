import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ProjectDetail } from "@/components/features/projects/ProjectDetail";
import { RelatedProjects } from "@/components/features/projects/RelatedProjects";
import type { ProjectSummary } from "@/components/features/projects/types";
import { getLatestPublicProjects, getPublicProject } from '@/lib/api/projects';

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const project = await getPublicProject(id).catch(() => null);
  if (!project) return { title: "Proyecto no encontrado" };
  return { title: project.title, description: project.description.slice(0, 160) };
}

/** "Más proyectos": usa el catálogo existente; si falla, la sección simplemente no se muestra. */
async function loadRelated(currentId: string): Promise<ProjectSummary[]> {
  try {
    const latest = await getLatestPublicProjects();
    return latest.filter((p) => String(p.id) !== currentId).slice(0, 3);
  } catch {
    return [];
  }
}

export default async function ProjectDetailPage({ params }: Props) {
  const { id } = await params;
  const project = await getPublicProject(id);
  if (!project) notFound();

  const related = await loadRelated(id);

  return (
    <>
      <ProjectDetail project={project} />
      <RelatedProjects projects={related} />
    </>
  );
}
