"use client";

import { useRouter } from "next/navigation";
import { buildStudentsUrl } from "@/lib/students-url";
import { Pagination } from "@/components/ui/navigation/Pagination";

/** Paginación del directorio: conserva búsqueda y tecnologías, y cambia `?page=` en la URL. */
export function StudentPagination({
  page,
  pageCount,
  search,
  skills,
}: {
  page: number;
  pageCount: number;
  search: string;
  skills: string[];
}) {
  const router = useRouter();

  return (
    <Pagination
      page={page}
      pageCount={pageCount}
      onPageChange={(p) => router.push(buildStudentsUrl({ search, skills, page: p }))}
    />
  );
}