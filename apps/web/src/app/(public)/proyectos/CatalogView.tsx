'use client';

import { useState, useTransition, type FormEvent } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import type {
  CatalogFilterOptions,
  PaginatedResult,
} from '@/lib/api/projects';
import type { ProjectSummary } from '@/components/features/projects/types';
import { AppLink } from '@/components/ui/AppLink';
import { Button } from '@/components/ui/Button';
import { Checkbox } from '@/components/ui/forms/Choice';
import { SearchInput } from '@/components/ui/forms/SearchInput';
import {
  FilterGroup,
  FilterPanel,
} from '@/components/ui/navigation/FilterPanel';
import { Pagination } from '@/components/ui/navigation/Pagination';
import { ProjectCard } from '@/components/features/projects/ProjectCard';

interface ActiveFilters {
  search: string;
  years: number[];
  categoryIds: number[];
  technologyIds: number[];
}

interface CatalogViewProps {
  catalog: PaginatedResult<ProjectSummary>;
  filterOptions: CatalogFilterOptions;
  activeFilters: ActiveFilters;
  errorMessage?: string;
}

function toggleNumber(list: number[], value: number): number[] {
  return list.includes(value)
    ? list.filter((item) => item !== value)
    : [...list, value];
}

export function CatalogView({
  catalog,
  filterOptions,
  activeFilters,
  errorMessage,
}: CatalogViewProps) {
  const router = useRouter();
  const pathname = usePathname();
  const [isPending, startTransition] = useTransition();

  const [searchText, setSearchText] = useState(activeFilters.search);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const navigateWithFilters = (next: ActiveFilters, nextPage = 1) => {
    const params = new URLSearchParams();

    if (next.search.trim()) {
      params.set('search', next.search.trim());
    }
    if (next.years.length > 0) {
      params.set('years', next.years.join(','));
    }
    if (next.categoryIds.length > 0) {
      params.set('categoryIds', next.categoryIds.join(','));
    }
    if (next.technologyIds.length > 0) {
      params.set('technologyIds', next.technologyIds.join(','));
    }
    if (nextPage > 1) {
      params.set('page', String(nextPage));
    }

    const qs = params.toString();
    startTransition(() => {
      router.push(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
    });
  };

  const handleSearchSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    navigateWithFilters({ ...activeFilters, search: searchText }, 1);
  };

  const handleClearAll = () => {
    setSearchText('');
    startTransition(() => {
      router.push(pathname, { scroll: false });
    });
  };

  const activeFiltersCount =
    activeFilters.years.length +
    activeFilters.categoryIds.length +
    activeFilters.technologyIds.length;

  const hasAnyFilterOrSearch =
    activeFiltersCount > 0 || Boolean(activeFilters.search);

  const hasFilterOptions =
    filterOptions.years.length > 0 ||
    filterOptions.technologies.length > 0 ||
    filterOptions.categories.length > 0;

  const showSidebar = hasFilterOptions || hasAnyFilterOrSearch;

  return (
    <div className="min-h-full bg-[#FBF7F8]">
      {/* Cabecera del catálogo */}
      <section className="border-b border-line-soft bg-white">
        <div className="mx-auto max-w-7xl space-y-4 px-4 py-8">
          <nav aria-label="Breadcrumb" className="text-sm text-ink-muted">
            <ol className="flex items-center gap-2">
              <li>
                <AppLink href="/" className="hover:text-brand">
                  Inicio
                </AppLink>
              </li>
              <li aria-hidden="true">›</li>
              <li className="font-medium text-ink-nav">Proyectos</li>
            </ol>
          </nav>

          <div className="space-y-1.5">
            <h1 className="text-3xl font-extrabold tracking-tight">
              Proyectos finales
            </h1>
            <p className="text-base text-ink-muted">
              Explorá los trabajos aprobados por el equipo docente.
            </p>
          </div>

          <form
            onSubmit={handleSearchSubmit}
            className="flex max-w-2xl flex-col gap-2.5 pt-2 sm:flex-row"
          >
            <div className="flex-1">
              <SearchInput
                value={searchText}
                onChange={(e) => {
                  const val = e.target.value;
                  setSearchText(val);
                  if (val === '' && activeFilters.search !== '') {
                    navigateWithFilters({ ...activeFilters, search: '' }, 1);
                  }
                }}
                placeholder="Buscar por título o palabra clave"
                aria-label="Buscar proyectos por título o palabra clave"
              />
            </div>
            <Button type="submit" variant="primary" className="shrink-0">
              Buscar
            </Button>
          </form>
        </div>
      </section>

      {/* Cuerpo: Panel lateral de filtros + Grilla de proyectos */}
      <section className="mx-auto max-w-7xl px-4 py-8">
        <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
          {/* Barra móvil para mostrar/ocultar filtros */}
          <div className="flex items-center justify-between lg:hidden">
            <p className="text-sm text-ink-muted">
              Mostrando{' '}
              <span className="font-bold text-ink-nav">
                {catalog.meta.total}
              </span>{' '}
              {catalog.meta.total === 1 ? 'proyecto' : 'proyectos'}
            </p>
            {showSidebar && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setMobileFiltersOpen((prev) => !prev)}
              >
                {mobileFiltersOpen
                  ? 'Ocultar filtros'
                  : `Filtros${activeFiltersCount > 0 ? ` (${activeFiltersCount})` : ''}`}
              </Button>
            )}
          </div>

          {/* Sidebar de filtros */}
          {showSidebar && (
            <div
              className={`lg:col-span-3 ${
                mobileFiltersOpen ? 'block' : 'hidden lg:block'
              }`}
            >
              <FilterPanel
                onClear={hasAnyFilterOrSearch ? handleClearAll : undefined}
              >
                {filterOptions.years.length > 0 && (
                  <FilterGroup legend="Año">
                    {filterOptions.years.map((year) => (
                      <Checkbox
                        key={year}
                        label={year}
                        checked={activeFilters.years.includes(year)}
                        onChange={() =>
                          navigateWithFilters(
                            {
                              ...activeFilters,
                              search: searchText,
                              years: toggleNumber(activeFilters.years, year),
                            },
                            1,
                          )
                        }
                      />
                    ))}
                  </FilterGroup>
                )}

                {filterOptions.technologies.length > 0 && (
                  <FilterGroup legend="Tecnología">
                    {filterOptions.technologies.map((tech) => (
                      <Checkbox
                        key={tech.id}
                        label={tech.name}
                        checked={activeFilters.technologyIds.includes(tech.id)}
                        onChange={() =>
                          navigateWithFilters(
                            {
                              ...activeFilters,
                              search: searchText,
                              technologyIds: toggleNumber(
                                activeFilters.technologyIds,
                                tech.id,
                              ),
                            },
                            1,
                          )
                        }
                      />
                    ))}
                  </FilterGroup>
                )}

                {filterOptions.categories.length > 0 && (
                  <FilterGroup legend="Categoría">
                    {filterOptions.categories.map((cat) => (
                      <Checkbox
                        key={cat.id}
                        label={cat.name}
                        checked={activeFilters.categoryIds.includes(cat.id)}
                        onChange={() =>
                          navigateWithFilters(
                            {
                              ...activeFilters,
                              search: searchText,
                              categoryIds: toggleNumber(
                                activeFilters.categoryIds,
                                cat.id,
                              ),
                            },
                            1,
                          )
                        }
                      />
                    ))}
                  </FilterGroup>
                )}
              </FilterPanel>
            </div>
          )}

          {/* Grilla de resultados, paginación y estado vacío / error */}
          <div
            className={`space-y-6 transition-opacity ${
              showSidebar ? 'lg:col-span-9' : 'lg:col-span-12'
            } ${isPending ? 'pointer-events-none opacity-60' : 'opacity-100'}`}
          >
            <div className="hidden items-center justify-between lg:flex">
              <p className="text-sm text-ink-muted">
                Mostrando{' '}
                <span className="font-bold text-ink-nav">
                  {catalog.meta.total}
                </span>{' '}
                {catalog.meta.total === 1 ? 'proyecto' : 'proyectos'}
              </p>
            </div>

            {catalog.data.length > 0 ? (
              <>
                <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
                  {catalog.data.map((project) => (
                    <ProjectCard
                      key={project.id}
                      project={project}
                      variant="catalog"
                    />
                  ))}
                </div>

                <Pagination
                  page={catalog.meta.page}
                  pageCount={catalog.meta.totalPages}
                  onPageChange={(nextPage) => {
                    navigateWithFilters(
                      { ...activeFilters, search: searchText },
                      nextPage,
                    );
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                />
              </>
            ) : (
              <div
                role={errorMessage ? 'alert' : undefined}
                className="space-y-3 rounded-2xl border border-line-soft bg-white p-12 text-center"
              >
                <h2 className="text-lg font-bold">
                  {errorMessage
                    ? 'No pudimos cargar los proyectos'
                    : hasAnyFilterOrSearch
                      ? 'No encontramos proyectos con esos criterios'
                      : 'Aún no hay proyectos publicados'}
                </h2>
                <p className="mx-auto max-w-md text-sm text-ink-muted">
                  {errorMessage
                    ? errorMessage
                    : hasAnyFilterOrSearch
                      ? 'Probá quitando alguno de los filtros activos o buscando con otra palabra clave.'
                      : 'Todavía no hay trabajos finales aprobados disponibles para ver en el catálogo.'}
                </p>

                {errorMessage ? (
                  <div className="pt-2">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => startTransition(() => router.refresh())}
                    >
                      Reintentar
                    </Button>
                  </div>
                ) : (
                  hasAnyFilterOrSearch && (
                    <div className="pt-2">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={handleClearAll}
                      >
                        Limpiar filtros
                      </Button>
                    </div>
                  )
                )}
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}