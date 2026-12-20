"use client";

import { Button } from "@/components/ui/Button";

export type PaginationProps = {
  page: number;
  pageCount: number;
  onPageChange: (page: number) => void;
};

function getPages(page: number, count: number): Array<number | "…"> {
  if (count <= 7) return Array.from({ length: count }, (_, i) => i + 1);
  const set = new Set([1, count, page - 1, page, page + 1]);
  const nums = [...set].filter((n) => n >= 1 && n <= count).sort((a, b) => a - b);
  const out: Array<number | "…"> = [];
  nums.forEach((n, i) => {
    const prev = nums[i - 1];
    if (prev !== undefined && n - prev > 1) out.push("…");
    out.push(n);
  });
  return out;
}

/** Paginación numérica (listados de proyectos y usuarios). `page` empieza en 1. */
export function Pagination({ page, pageCount, onPageChange }: PaginationProps) {
  if (pageCount <= 1) return null;
  return (
    <nav aria-label="Paginación" className="mt-12 flex flex-wrap justify-center gap-2">
      <Button
        variant="outline"
        size="sm"
        className="min-h-11 border-line-field text-ink-muted"
        disabled={page <= 1}
        onClick={() => onPageChange(page - 1)}
      >
        ‹ Anterior
      </Button>
      {getPages(page, pageCount).map((p, i) =>
        p === "…" ? (
          <span key={`gap-${i}`} aria-hidden="true" className="flex size-11 items-center justify-center text-ink-muted">
            …
          </span>
        ) : (
          <Button
            key={p}
            size="icon"
            variant={p === page ? "primary" : "outline"}
            aria-current={p === page ? "page" : undefined}
            aria-label={`Página ${p}`}
            onClick={() => onPageChange(p)}
          >
            {p}
          </Button>
        ),
      )}
      <Button
        variant="outline"
        size="sm"
        className="min-h-11"
        disabled={page >= pageCount}
        onClick={() => onPageChange(page + 1)}
      >
        Siguiente ›
      </Button>
    </nav>
  );
}
