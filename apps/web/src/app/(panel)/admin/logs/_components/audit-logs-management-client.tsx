"use client";

import { useRouter } from "next/navigation";
import { DataTable, Pagination, Pill, type DataTableColumn } from "@/components";
import { ROUTES } from "@/constants";
import type { AuditLogEntry } from "@/lib/audit-logs/types";
import type { PaginatedResult } from "@/lib/users/types";

function formatDate(value: string): string {
  return new Intl.DateTimeFormat("es-AR", {
    dateStyle: "short",
    timeStyle: "short",
  }).format(new Date(value));
}

export function AuditLogsManagementClient({
  result,
}: {
  result: PaginatedResult<AuditLogEntry>;
}) {
  const router = useRouter();

  const columns: Array<DataTableColumn<AuditLogEntry>> = [
    {
      key: "date",
      header: "FECHA",
      width: "150px",
      cell: (log) => (
        <time
          dateTime={log.createdAt}
          className="text-sm text-ink-muted"
          title={new Date(log.createdAt).toLocaleString()}
        >
          {formatDate(log.createdAt)}
        </time>
      ),
    },
    {
      key: "actor",
      header: "USUARIO",
      width: "minmax(0, 1.5fr)",
      cell: (log) => (
        <span
          className="block truncate text-sm text-ink-muted"
          title={log.actorEmail ?? undefined}
        >
          {log.actorEmail ?? "No autenticado"}
        </span>
      ),
    },
    {
      key: "action",
      header: "ACCIÓN",
      width: "minmax(0, 2fr)",
      cell: (log) => (
        <span
          className="block truncate font-mono text-xs text-ink"
          title={`${log.method} ${log.path}`}
        >
          {log.method} {log.path}
        </span>
      ),
    },
    {
      key: "status",
      header: "RESULTADO",
      width: "145px",
      cell: (log) => (
        <span className="inline-flex items-center gap-2">
          <Pill tone={log.statusCode >= 400 ? "rejected" : "approved"}>
            {log.statusCode}
          </Pill>
          {log.error && (
            <span className="truncate text-xs text-ink-muted" title={log.error}>
              {log.error}
            </span>
          )}
        </span>
      ),
    },
    {
      key: "duration",
      header: "DURACIÓN",
      width: "90px",
      align: "right",
      cell: (log) => (
        <span className="text-sm text-ink-muted">{log.durationMs} ms</span>
      ),
    },
  ];

  return (
    <section aria-labelledby="audit-logs-heading" className="space-y-4">
      <h2 id="audit-logs-heading" className="sr-only">
        Registro de actividad
      </h2>
      <DataTable
        label="Logs de auditoría"
        columns={columns}
        rows={result.data}
        getRowKey={(log) => log.id}
        minWidth={900}
        emptyMessage="Todavía no hay actividad registrada."
      />
      <div className="flex flex-wrap items-center justify-between gap-3 text-sm text-ink-muted">
        <span>
          Mostrando {result.data.length} de {result.meta.total}{" "}
          {result.meta.total === 1 ? "evento" : "eventos"}
        </span>
        <span>
          Página {result.meta.page} de {Math.max(1, result.meta.totalPages)}
        </span>
      </div>
      <Pagination
        page={result.meta.page}
        pageCount={result.meta.totalPages}
        onPageChange={(page) =>
          router.push(
            page === 1 ? ROUTES.adminLogs : `${ROUTES.adminLogs}?page=${page}`,
            { scroll: false },
          )
        }
      />
    </section>
  );
}
