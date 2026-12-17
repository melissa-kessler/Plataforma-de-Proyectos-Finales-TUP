import { groupByLetter } from "@/lib/alphabet";
import { Container } from "@/components/layout/Container";
import { EmptyState } from "@/components/ui/EmptyState";
import { StudentCard } from "./StudentCard";
import { StudentPagination } from "./StudentPagination";
import type { StudentSummary } from "./types";

export type StudentListProps = {
  students: StudentSummary[];
  total: number;
  page: number;
  totalPages: number;
  search: string;
};

export function StudentList({ students, total, page, totalPages, search }: StudentListProps) {
  const groups = groupByLetter(students);

  if (groups.length === 0) {
    return (
      <Container className="py-16">
        <EmptyState title={search ? "No encontramos estudiantes" : "Todavía no hay perfiles públicos"}>
          {search
            ? "Probá con otro nombre o con otra palabra del rol."
            : "Cuando los estudiantes hagan público su perfil, van a aparecer acá."}
        </EmptyState>
      </Container>
    );
  }

  return (
    <Container className="pt-6 pb-18">
      <p className="mb-6 text-[15px] text-ink-muted" role="status">
        {total} {total === 1 ? "estudiante" : "estudiantes"}
      </p>

      <div className="flex flex-col gap-10">
        {groups.map((g) => (
          <section key={g.letter} aria-label={`Estudiantes con ${g.letter}`}>
            <div className="mb-4 flex items-center gap-4">
              <span
                aria-hidden="true"
                className="grid size-11 shrink-0 place-items-center rounded-full bg-brand text-xl font-bold text-white"
              >
                {g.letter}
              </span>
              <span aria-hidden="true" className="h-px flex-1 bg-line" />
            </div>
            <ul className="m-0 grid list-none grid-cols-1 gap-3.5 p-0 lg:grid-cols-2">
              {g.students.map((s) => (
                <StudentCard key={s.id} student={s} />
              ))}
            </ul>
          </section>
        ))}
      </div>

      <StudentPagination page={page} pageCount={totalPages} search={search} />
    </Container>
  );
}