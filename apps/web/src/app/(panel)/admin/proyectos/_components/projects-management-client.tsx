"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Button,
  DataTable,
  FilterChips,
  Pagination,
  Pill,
  SearchInput,
  type DataTableColumn,
  type FilterChipOption,
  type PillTone,
} from "@/components";
import { ROUTES } from "@/constants";
import {
  PROJECT_STATUS_FILTERS,
  buildAdminProjectsUrl,
  parseOrder,
  parseStatus,
  parseVisibility,
  type ProjectStatusFilter,
  type VisibilityFilter,
  type YearOrder,
} from "@/lib/projects/admin-url";
import type {
  AdminProjectRow,
  PaginatedAdminProjects,
} from "@/lib/projects/admin-types";

/** Estados de publicación (PublicationStatusName) */
const STATUS_DISPLAY: Record<
  ProjectStatusFilter,
  { label: string; tone: PillTone }
> = {
  pending: { label: "En revisión", tone: "review" },
  observed: { label: "Observado", tone: "observed" },
  approved: { label: "Aprobado", tone: "approved" },
  rejected: { label: "Rechazado", tone: "rejected" },
};

function getStatusDisplay(name: string): { label: string; tone: PillTone } {
  return STATUS_DISPLAY[name as ProjectStatusFilter] ?? { label: name, tone: "neutral" };
}

const STATUS_OPTIONS: Array<FilterChipOption<"all" | ProjectStatusFilter>> = [
  { value: "all", label: "Todos" },
  ...PROJECT_STATUS_FILTERS.map((value) => ({
    value,
    label: STATUS_DISPLAY[value].label,
  })),
];

const VISIBILITY_OPTIONS: Array<FilterChipOption<"all" | VisibilityFilter>> = [
  { value: "all", label: "Todas" },
  { value: "public", label: "Públicas" },
  { value: "private", label: "Privadas" },
];

/** La página pública solo existe para proyectos aprobados y públicos. */
function hasPublicPage(project: AdminProjectRow): boolean {
  return project.isPublic && project.status === "approved";
}

function SortArrow({
  direction,
  active,
  onClick,
}: {
  direction: YearOrder;
  active: boolean;
  onClick: () => void;
}) {
  const label =
    direction === "asc"
      ? "Ordenar por año, del más antiguo al más nuevo"
      : "Ordenar por año, del más nuevo al más antiguo";
  return (
    <button
      type="button"
      aria-label={label}
      aria-pressed={active}
      title={label}
      onClick={onClick}
      className={`block cursor-pointer rounded px-0.5 py-[1px] leading-none ${
        active ? "text-brand" : "text-ink-muted/60 hover:text-brand"
      }`}
    >
      <svg width="11" height="7" viewBox="0 0 10 6" aria-hidden="true">
        {direction === "asc" ? (
          <path d="M5 0 10 6H0z" fill="currentColor" />
        ) : (
          <path d="M0 0h10L5 6z" fill="currentColor" />
        )}
      </svg>
    </button>
  );
}

export function ProjectsManagementClient({
  result,
}: {
  result: PaginatedAdminProjects;
}) {
  const router = useRouter();
  const params = useSearchParams();
  const urlSearch = params.get("search") ?? "";
  const status = parseStatus(params.get("status"));
  const visibility = parseVisibility(params.get("visibility"));
  const order = parseOrder(params.get("order"));

  const [value, setValue] = useState(urlSearch);

  useEffect(() => {
    if (value.trim() === urlSearch) return;
    const timer = setTimeout(() => {
      router.replace(
        buildAdminProjectsUrl({ search: value.trim(), status, visibility, order }),
        { scroll: false },
      );
    }, 350);
    return () => clearTimeout(timer);
  }, [value, urlSearch, status, visibility, order, router]);

  const update = (next: {
    status?: ProjectStatusFilter;
    visibility?: VisibilityFilter;
    order?: YearOrder;
  }) =>
    router.replace(
      buildAdminProjectsUrl({
        search: value.trim(),
        status,
        visibility,
        order,
        ...next,
      }),
      { scroll: false },
    );

  const clearAll = () => {
    setValue("");
    router.replace(ROUTES.adminProjects, { scroll: false });
  };

  const toggleOrder = (direction: YearOrder) =>
    update({ order: order === direction ? undefined : direction });

  const columns: Array<DataTableColumn<AdminProjectRow>> = [
    {
      key: "title",
      header: "PROYECTO",
      width: "minmax(0, 3fr)",
      cell: (project) => (
        <span
          className="line-clamp-2 font-semibold break-words text-ink"
          title={project.title}
        >
          {project.title}
        </span>
      ),
    },
    {
      key: "creator",
      header: "AUTOR",
      width: "minmax(0, 1.4fr)",
      cell: (project) => {
        const name =
          `${project.creator.firstName} ${project.creator.lastName}`.trim();
        return (
          <span
            className="line-clamp-2 text-[15px] break-words text-ink-muted"
            title={name}
          >
            {name}
          </span>
        );
      },
    },
    {
      key: "year",
      header: (
        <span className="inline-flex items-center gap-1.5">
          AÑO
          <span className="inline-flex flex-col gap-[3px]">
            <SortArrow
              direction="asc"
              active={order === "asc"}
              onClick={() => toggleOrder("asc")}
            />
            <SortArrow
              direction="desc"
              active={order === "desc"}
              onClick={() => toggleOrder("desc")}
            />
          </span>
        </span>
      ),
      width: "84px",
      cell: (project) => (
        <span className="text-[15px] text-ink-muted">{project.year}</span>
      ),
    },
    {
      key: "status",
      header: "ESTADO",
      width: "130px",
      cell: (project) => {
        const meta = getStatusDisplay(project.status);
        return <Pill tone={meta.tone}>{meta.label}</Pill>;
      },
    },
    {
      key: "visibility",
      header: "VISIBILIDAD",
      width: "115px",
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
      width: "80px",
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

  const hasFilters =
    urlSearch !== "" || status !== undefined || visibility !== undefined;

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

        <div className="flex flex-wrap items-center gap-x-4 gap-y-3">
          <div className="w-full min-w-0 sm:max-w-[360px] sm:flex-1">
            <SearchInput
              aria-label="Buscar proyectos por nombre o autor"
              placeholder="Buscar por proyecto o autor"
              value={value}
              onChange={(e) => setValue(e.target.value)}
              className="min-h-11 py-2 text-[15px]"
            />
          </div>
          {hasFilters && (
            <Button
              variant="ghost"
              size="sm"
              className="text-brand"
              onClick={clearAll}
            >
              Limpiar filtros
            </Button>
          )}
        </div>

        <div className="flex flex-wrap gap-x-8 gap-y-4">
          <div className="space-y-1.5">
            <p className="text-sm font-semibold text-ink-muted">Estado</p>
            <FilterChips
              label="Filtrar proyectos por estado"
              options={STATUS_OPTIONS}
              value={status ?? "all"}
              onChange={(next) =>
                update({ status: next === "all" ? undefined : next })
              }
            />
          </div>
          <div className="space-y-1.5">
            <p className="text-sm font-semibold text-ink-muted">Visibilidad</p>
            <FilterChips
              label="Filtrar proyectos por visibilidad"
              options={VISIBILITY_OPTIONS}
              value={visibility ?? "all"}
              onChange={(next) =>
                update({ visibility: next === "all" ? undefined : next })
              }
            />
          </div>
        </div>

        <DataTable
          label="Proyectos de la plataforma"
          columns={columns}
          rows={result.data}
          getRowKey={(project) => String(project.id)}
          minWidth={820}
          emptyMessage={
            hasFilters
              ? "No encontramos proyectos que coincidan con la búsqueda o los filtros."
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
            router.push(
              buildAdminProjectsUrl({
                search: urlSearch,
                status,
                visibility,
                order,
                page: nextPage,
              }),
              { scroll: false },
            )
          }
        />
      </section>
    </div>
  );
}