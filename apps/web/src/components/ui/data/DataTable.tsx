import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";

export type DataTableColumn<T> = {
  key: string;
  header: string;
  /** Ancho de la columna en CSS grid: "2fr", "120px", "minmax(0,1fr)". Por defecto "1fr". */
  width?: string;
  align?: "left" | "right";
  cell: (row: T, index: number) => ReactNode;
};

export type DataTableProps<T> = {
  columns: Array<DataTableColumn<T>>;
  rows: T[];
  getRowKey: (row: T, index: number) => string;
  /** Nombre accesible de la tabla. */
  label: string;
  /** Ancho mínimo antes de hacer scroll horizontal. */
  minWidth?: number;
  /** Mensaje cuando no hay filas. */
  emptyMessage?: ReactNode;
  className?: string;
};

/**
 * Tabla basada en CSS grid con roles ARIA (table/row/cell).
 * La usan: proyectos asignados, estudiantes, usuarios, solicitudes, moderación, logs.
 */
export function DataTable<T>({
  columns,
  rows,
  getRowKey,
  label,
  minWidth = 900,
  emptyMessage = "No hay resultados.",
  className,
}: DataTableProps<T>) {
  const template = columns.map((c) => c.width ?? "1fr").join(" ");
  const rowClass = "grid items-center gap-4 px-6 py-4";
  return (
    <Card role="table" aria-label={label} className={cn("overflow-x-auto", className)}>
      <div style={{ minWidth }}>
        <div
          role="row"
          style={{ gridTemplateColumns: template }}
          className={cn(rowClass, "bg-brand-wash text-[13px] font-bold tracking-[.6px] text-ink-nav uppercase")}
        >
          {columns.map((c) => (
            <span
              key={c.key}
              role="columnheader"
              className={cn(c.align === "right" && "text-right")}
            >
              {c.header}
            </span>
          ))}
        </div>
        {rows.map((row, i) => (
          <div
            key={getRowKey(row, i)}
            role="row"
            style={{ gridTemplateColumns: template }}
            className={cn(rowClass, "border-t border-line-soft")}
          >
            {columns.map((c) => (
              <div
                key={c.key}
                role="cell"
                className={cn("min-w-0", c.align === "right" && "flex justify-end")}
              >
                {c.cell(row, i)}
              </div>
            ))}
          </div>
        ))}
        {rows.length === 0 && <EmptyState variant="inline">{emptyMessage}</EmptyState>}
      </div>
    </Card>
  );
}
