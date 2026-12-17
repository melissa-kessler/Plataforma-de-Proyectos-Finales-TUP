"use client";

import { useRouter } from "next/navigation";
import { ROUTES } from "@/constants";
import { Pagination } from "@/components/ui/navigation/Pagination";

export function StudentPagination({ page, pageCount, search }: { page: number; pageCount: number; search: string }) {
  const router = useRouter();

  return (
    <Pagination
      page={page}
      pageCount={pageCount}
      onPageChange={(p) => {
        const qs = new URLSearchParams();
        if (search) qs.set("search", search);
        if (p > 1) qs.set("page", String(p));
        const query = qs.toString();
        router.push(query ? `${ROUTES.students}?${query}` : ROUTES.students);
      }}
    />
  );
}