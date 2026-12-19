import { Suspense } from "react";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { ROUTES } from "@/constants";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { Container } from "@/components/layout/Container";
import { Hero } from "@/components/layout/Hero";
import { StudentList } from "@/components/features/students/StudentList";
import { StudentSearchBar } from "@/components/features/students/StudentSearchBar";
import { StudentsCta } from "@/components/features/students/StudentsCta";
import { StudentDirectorySkeleton } from "@/components/features/students/StudentDirectorySkeleton";
import type { SkillOption } from "@/components/features/students/types";
import { buildStudentsUrl, parseSkills } from "@/lib/students-url";
import { getPublicStudentProfiles, getPublicStudentSkills, toStudentSummary } from "@/lib/profiles/api";
import type { PaginatedProfiles } from "@/lib/profiles/types";

export const metadata: Metadata = {
  title: "Estudiantes",
  description: "Explorá los perfiles públicos de los estudiantes de la Tecnicatura y conocé sus proyectos finales.",
};

const PAGE_SIZE = 20;

type Props = { searchParams: Promise<{ search?: string; skills?: string; page?: string }> };

/** Buscador + chips de tecnologías. Si falla pedir las opciones, queda solo el buscador. */
async function StudentToolbar() {
  let options: SkillOption[] = [];
  try {
    options = await getPublicStudentSkills();
  } catch {
    options = [];
  }
  return <StudentSearchBar skillOptions={options} />;
}

async function StudentsContent({ searchParams }: Props) {
  const params = await searchParams;
  const search = params.search?.trim() ?? "";
  const skills = parseSkills(params.skills);
  const page = Math.max(1, Number(params.page) || 1);

  let result: PaginatedProfiles | null = null;
  try {
    result = await getPublicStudentProfiles({ page, limit: PAGE_SIZE, search, skills });
  } catch {
    result = null;
  }

  if (!result) {
    return (
      <Container className="py-24">
        <EmptyState title="No pudimos cargar los estudiantes" action={<Button href={ROUTES.home}>Volver al inicio</Button>}>
          Ocurrió un problema al conectar con el servidor. Intentá nuevamente en unos instantes.
        </EmptyState>
      </Container>
    );
  }

  if (page > 1 && result.data.length === 0) {
    redirect(buildStudentsUrl({ search, skills }));
  }

  return (
    <StudentList
      students={result.data.map(toStudentSummary)}
      total={result.meta.total}
      page={result.meta.page}
      totalPages={result.meta.totalPages}
      search={search}
      skills={skills}
    />
  );
}

export default function StudentsPage({ searchParams }: Props) {
  return (
    <>
      <Hero
        size="sm"
        breadcrumb={[{ label: "Inicio", href: ROUTES.home }, { label: "Estudiantes" }]}
        title="Explorá los perfiles de nuestros estudiantes"
        description="Conocé a quienes desarrollaron los proyectos finales de la tecnicatura, sus roles y sus trabajos."
      />
      <Suspense fallback={null}>
        <StudentToolbar />
      </Suspense>
      <Suspense fallback={<StudentDirectorySkeleton />}>
        <StudentsContent searchParams={searchParams} />
      </Suspense>
      <StudentsCta />
    </>
  );
}