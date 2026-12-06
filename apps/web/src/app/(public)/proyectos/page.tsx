import { Suspense } from 'react';
import {
  getPublicCatalog,
  getPublicCatalogFilterOptions,
} from '@/lib/api/projects';
import { CatalogView } from './CatalogView';

interface ProjectsPageProps {
  searchParams: Promise<{
    search?: string;
    year?: string;
    categoryId?: string;
    technologyIds?: string;
    page?: string;
  }>;
}

async function CatalogContent({ searchParams }: ProjectsPageProps) {
  const params = await searchParams;

  const search = params.search ?? '';
  const parsedYear = params.year ? Number(params.year) : undefined;
  const year =
    parsedYear && !Number.isNaN(parsedYear) ? parsedYear : undefined;

  const parsedCategoryId = params.categoryId
    ? Number(params.categoryId)
    : undefined;
  const categoryId =
    parsedCategoryId && !Number.isNaN(parsedCategoryId)
      ? parsedCategoryId
      : undefined;

  const technologyIds = params.technologyIds
    ? params.technologyIds
        .split(',')
        .map(Number)
        .filter((n) => !Number.isNaN(n) && n > 0)
    : [];

  const page = Math.max(1, Number(params.page) || 1);

  try {
    const [catalog, filterOptions] = await Promise.all([
      getPublicCatalog({
        search,
        year,
        categoryId,
        technologyIds,
        page,
        limit: 9,
      }),
      getPublicCatalogFilterOptions(),
    ]);

    return (
      <CatalogView
        catalog={catalog}
        filterOptions={filterOptions}
        activeFilters={{
          search,
          year,
          categoryId,
          technologyIds,
        }}
      />
    );
  } catch {
    return (
      <CatalogView
        catalog={{
          data: [],
          meta: {
            total: 0,
            page: 1,
            limit: 9,
            totalPages: 0,
            hasNextPage: false,
            hasPreviousPage: false,
          },
        }}
        filterOptions={{ years: [], categories: [], technologies: [] }}
        activeFilters={{
          search,
          year,
          categoryId,
          technologyIds,
        }}
        errorMessage="No pudimos cargar los proyectos en este momento. Intentá nuevamente en unos instantes."
      />
    );
  }
}

export default function ProjectsPage({ searchParams }: ProjectsPageProps) {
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