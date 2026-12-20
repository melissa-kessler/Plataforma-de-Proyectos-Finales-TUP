"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import {
  Button,
  DataTable,
  Pagination,
  Pill,
  SearchInput,
  type DataTableColumn,
  type PillTone,
} from "@/components";
import { ROUTES } from "@/constants";
import type {
  AdminProjectRow,
  PaginatedAdminProjects,
} from "@/lib/projects/admin-types";

/** Estados de publicación (PublicationStatusName) */
const STATUS_DISPLAY: Record<string, { label: string; tone: PillTone }> = {
  pending: { label: "En revisión", tone: "review" },
  observed: { label: "Observado", tone: "observed" },
  approved: { label: "Aprobado", tone: "approved" },
  rejected: { label: "Rechazado", tone: "rejected" },
};

function getStatusDisplay(name: string): { label: string; tone: PillTone } {
  return STATUS_DISPLAY[name] ?? { label: name, tone: "neutral" };
}

/** La página pública solo existe para proyectos aprobados y públicos. */
function hasPublicPage(project: AdminProjectRow): boolean {
  return project.isPublic && project.status === "approved";
}

function buildUrl(pathname: string, search: string, page: number): string {
  const params = new URLSearchParams();
  if (search) params.set("search", search);
  if (page > 1) params.set("page", String(page));
  const qs = params.toString();
  return qs ? `${pathname}?${qs}` : pathname;
}

export function ProjectsManagementClient({
  result,
}: {
  result: PaginatedAdminProjects;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const urlSearch = useSearchParams().get("search") ?? "";
  const [value, setValue] = useState(urlSearch);

  // Búsqueda por nombre
  useEffect(() => {
    if (value.trim() === urlSearch) return;
    const timer = setTimeout(() => {
      router.replace(buildUrl(pathname, value.trim(), 1), { scroll: false });
    }, 350);
    return () => clearTimeout(timer);
  }, [value, urlSearch, pathname, router]);

  const columns: Array<DataTableColumn<AdminProjectRow>> = [
    {
      key: "title",
      header: "PROYECTO",
      width: "minmax(0, 2fr)",
      cell: (project) => (
        <span
          className="block truncate font-semibold text-ink"
          title={project.title}
        >
          {project.title}
        </span>
      ),
    },
    {
      key: "creator",
      header: "AUTOR",
      width: "minmax(0, 1.3fr)",
      cell: (project) => {
        const name =
          `${project.creator.firstName} ${project.creator.lastName}`.trim();
        return (
          <span className="block truncate text-[15px] text-ink-muted" title={name}>
            {name}
          </span>
        );
      },
    },
    {
      key: "year",
      header: "AÑO",
      width: "70px",
      cell: (project) => (
        <span className="text-[15px] text-ink-muted">{project.year}</span>
      ),
    },
    {
      key: "status",
      header: "ESTADO",
      width: "140px",
      cell: (project) => {
        const meta = getStatusDisplay(project.status);
        return <Pill tone={meta.tone}>{meta.label}</Pill>;
      },
    },
    {
      key: "visibility",
      header: "VISIBILIDAD",
      width: "120px",
      cell: (project) =>
        project.isPublic ? (
          <Pill tone="approved">Pública</Pill>
        ) : (
          <Pill tone="neutral">Privada</Pill>
        ),
    },
    {
      key: "actions",
      header: "ACCIÓN",
      width: "90px",
      cell: (project) =>
        hasPublicPage(project) ? (
          <Button
            size="sm"
            variant="outline"
            href={ROUTES.project(project.id)}
            aria-label={`Ver el proyecto ${project.title}`}
          >
            Ver
          </Button>
        ) : (
          <Button
            size="sm"
            variant="outline"
            disabled
            title="Solo los proyectos aprobados y públicos tienen página pública"
            aria-label={`${project.title}: todavía no tiene página pública`}
          >
            Ver
          </Button>
        ),
    },
  ];

  const isSearching = urlSearch !== "";

  return (
    <div className="space-y-10">
      <header className="space-y-2">
        <h1 className="text-[40px] leading-tight font-bold tracking-[-0.8px] text-ink">
          Proyectos
        </h1>
        <p className="text-lg text-ink-muted">
          Listado de todos los proyectos cargados en la plataforma.
        </p>
      </header>

      <section aria-labelledby="projects-heading" className="space-y-4">
        <h2 id="projects-heading" className="sr-only">
          Listado de proyectos
        </h2>

        <div className="w-full min-w-0 lg:max-w-[340px]">
          <SearchInput
            aria-label="Buscar proyectos por nombre"
            placeholder="Buscar por nombre del proyecto"
            value={value}
            onChange={(e) => setValue(e.target.value)}
            className="min-h-11 py-2 text-[15px]"
          />
        </div>

        <DataTable
          label="Proyectos de la plataforma"
          columns={columns}
          rows={result.data}
          getRowKey={(project) => String(project.id)}
          minWidth={760}
          emptyMessage={
            isSearching
              ? `No encontramos proyectos que coincidan con “${urlSearch}”.`
              : "Todavía no hay proyectos cargados."
          }
        />

        <div className="flex flex-wrap items-center justify-between gap-3 text-sm text-ink-muted">
          <span>
            Mostrando {result.data.length} de {result.meta.total}{" "}
            {result.meta.total === 1 ? "proyecto" : "proyectos"}
          </span>
          <span>
            Página {result.meta.page} de {Math.max(1, result.meta.totalPages)}
          </span>
        </div>

        <Pagination
          page={result.meta.page}
          pageCount={result.meta.totalPages}
          onPageChange={(nextPage) =>
            router.push(buildUrl(pathname, urlSearch, nextPage), {
              scroll: false,
            })
          }
        />
      </section>
    </div>
  );
}