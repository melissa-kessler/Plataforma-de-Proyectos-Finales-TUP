import type { ProjectSummary } from '@/components/features/projects/types';

const API_BASE_URL = `${
  process.env.API_INTERNAL_URL ??
  process.env.NEXT_PUBLIC_API_URL ??
  'http://localhost:3001'
}/api`;

export interface PublicProjectCard {
  id: number;
  title: string;
  description: string;
  year: number;
  category: { id: number; name: string } | null;
  technologies: { id: number; name: string }[];
  coverUrl: string | null;
}

export interface PaginationMeta {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
}

export interface PaginatedResult<T> {
  data: T[];
  meta: PaginationMeta;
}

export interface FilterOption {
  id: number;
  name: string;
}

export interface CatalogFilterOptions {
  years: number[];
  categories: FilterOption[];
  technologies: FilterOption[];
}

export interface CatalogQueryParams {
  search?: string;
  years?: number[];
  categoryIds?: number[];
  technologyIds?: number[];
  page?: number;
  limit?: number;
}

export function mapPublicCardToProjectSummary(
  item: PublicProjectCard,
): ProjectSummary {
  return {
    id: item.id,
    title: item.title,
    summary: item.description,
    techs: item.technologies.map((t) => t.name),
    author: 'Autor',
    year: item.year,
    coverUrl: item.coverUrl,
    href: `/proyectos/${item.id}`,
  };
}

export async function getPublicCatalogFilterOptions(): Promise<CatalogFilterOptions> {
  const [yearsRes, categoriesRes, technologiesRes] = await Promise.all([
    fetch(`${API_BASE_URL}/projects/catalog/years`, {
      next: { revalidate: 300 },
    }),
    fetch(`${API_BASE_URL}/projects/catalog/categories`, {
      next: { revalidate: 300 },
    }),
    fetch(`${API_BASE_URL}/projects/catalog/technologies`, {
      next: { revalidate: 300 },
    }),
  ]);

  const [years, categories, technologies] = await Promise.all([
    yearsRes.ok ? (yearsRes.json() as Promise<number[]>) : Promise.resolve([]),
    categoriesRes.ok
      ? (categoriesRes.json() as Promise<FilterOption[]>)
      : Promise.resolve([]),
    technologiesRes.ok
      ? (technologiesRes.json() as Promise<FilterOption[]>)
      : Promise.resolve([]),
  ]);

  return {
    years: years.map(Number),
    categories: categories.map((c) => ({ id: Number(c.id), name: c.name })),
    technologies: technologies.map((t) => ({ id: Number(t.id), name: t.name })),
  };
}

export async function getPublicCatalog(
  params: CatalogQueryParams,
): Promise<PaginatedResult<ProjectSummary>> {
  const query = new URLSearchParams();
  const page = params.page ?? 1;
  const limit = params.limit ?? 9;

  query.set('page', String(page));
  query.set('limit', String(limit));

  if (params.search?.trim()) {
    query.set('search', params.search.trim());
  }

  if (params.years && params.years.length > 0) {
    query.set('years', params.years.join(','));
  }

  if (params.categoryIds && params.categoryIds.length > 0) {
    query.set('categoryIds', params.categoryIds.join(','));
  }

  if (params.technologyIds && params.technologyIds.length > 0) {
    query.set('technologyIds', params.technologyIds.join(','));
  }

  const res = await fetch(
    `${API_BASE_URL}/projects/catalog?${query.toString()}`,
    { cache: 'no-store' },
  );

  if (!res.ok) {
    throw new Error(`Error al obtener el catálogo (${res.status})`);
  }

  const payload: PaginatedResult<PublicProjectCard> = await res.json();

  return {
    data: payload.data.map(mapPublicCardToProjectSummary),
    meta: payload.meta,
  };
}