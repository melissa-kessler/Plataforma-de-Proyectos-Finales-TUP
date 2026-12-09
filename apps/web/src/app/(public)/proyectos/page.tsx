import { Suspense } from 'react';
import {
  getPublicCatalog,
  getPublicCatalogFilterOptions,
  type CatalogFilterOptions,
  type PaginatedResult,
} from '@/lib/api/projects';
import type { ProjectSummary } from '@/components/features/projects/types';
import { CatalogView } from './CatalogView';

interface ProyectosPageProps {
  searchParams: Promise<{
    search?: string;
    years?: string;
    categoryIds?: string;
    technologyIds?: string;
    page?: string;
  }>;
}

function parseNumberList(raw?: string): number[] {
  if (!raw) return [];
  return raw
    .split(',')
    .map(Number)
    .filter((n) => !Number.isNaN(n) && n > 0);
}

const EMPTY_CATALOG: PaginatedResult<ProjectSummary> = {
  data: [],
  meta: {
    total: 0,
    page: 1,
    limit: 9,
    totalPages: 0,
    hasNextPage: false,
    hasPreviousPage: false,
  },
};

const EMPTY_FILTERS: CatalogFilterOptions = {
  years: [],
  categories: [],
  technologies: [],
};

async function CatalogContent({ searchParams }: ProyectosPageProps) {
  const params = await searchParams;

  const search = params.search ?? '';
  const years = parseNumberList(params.years);
  const categoryIds = parseNumberList(params.categoryIds);
  const technologyIds = parseNumberList(params.technologyIds);
  const page = Math.max(1, Number(params.page) || 1);

  let catalog = EMPTY_CATALOG;
  let filterOptions = EMPTY_FILTERS;
  let errorMessage: string | undefined;

  try {
    [catalog, filterOptions] = await Promise.all([
      getPublicCatalog({
        search,
        years,
        categoryIds,
        technologyIds,
        page,
        limit: 9,
      }),
      getPublicCatalogFilterOptions(),
    ]);
  } catch {
    errorMessage =
      'No pudimos cargar los proyectos en este momento. Intentá nuevamente en unos instantes.';
  }

  return (
    <CatalogView
      catalog={catalog}
      filterOptions={filterOptions}
      activeFilters={{
        search,
        years,
        categoryIds,
        technologyIds,
      }}
      errorMessage={errorMessage}
    />
  );
}

export default function ProyectosPage({ searchParams }: ProyectosPageProps) {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl px-4 py-12 text-sm text-ink-muted">
          Cargando catálogo de proyectos...
        </div>
      }
    >
      <CatalogContent searchParams={searchParams} />
    </Suspense>
  );
}