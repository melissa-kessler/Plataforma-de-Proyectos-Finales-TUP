import type { ProjectSummary } from '@/components/features/projects/types';
import { cache } from 'react';
import { ROUTES } from '@/constants';
import type { ProjectDetailData } from '@/components/features/projects/detail-types';

const API_BASE_URL = `${
  process.env.API_INTERNAL_URL ??
  process.env.NEXT_PUBLIC_API_URL ??
  'http://localhost:3001'
}/api`;

const SUMMARY_MAX_LENGTH = 160;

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

function truncateAtWord(text: string, maxLength = SUMMARY_MAX_LENGTH): string {
  const clean = text.trim();
  if (clean.length <= maxLength) return clean;

  const sliced = clean.slice(0, maxLength);
  const lastSpace = sliced.lastIndexOf(' ');
  const cut = lastSpace > 0 ? sliced.slice(0, lastSpace) : sliced;

  return `${cut.replace(/[.,;:!?-]+$/, '')}...`;
}

export function mapPublicCardToProjectSummary(
  item: PublicProjectCard,
): ProjectSummary {
  return {
    id: item.id,
    title: item.title,
    summary: truncateAtWord(item.description),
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

export async function getLatestPublicProjects(): Promise<ProjectSummary[]> {
  const res = await fetch(`${API_BASE_URL}/projects/catalog/latest`, {
    cache: 'no-store',
  });

  if (!res.ok) {
    throw new Error(
      `Error al obtener los últimos proyectos (${res.status})`,
    );
  }

  const payload: PublicProjectCard[] = await res.json();
  return payload.map(mapPublicCardToProjectSummary);
}

/* ───────────── Detalle de un proyecto ───────────── */

export interface PublicProjectMember {
  userId: string;
  firstName: string;
  lastName: string;
  profileIsPublic: boolean;
}

export interface PublicProjectDetailResponse extends PublicProjectCard {
  demoUrl: string | null;
  repositoryUrl: string | null;
  media: { url: string }[];
  members?: PublicProjectMember[];
  reviewer?: { firstName: string; lastName: string } | null;
}

export function mapProjectDetail(
  item: PublicProjectDetailResponse,
): ProjectDetailData {
  const urls =
    item.media.length > 0
      ? item.media.map((m) => m.url)
      : item.coverUrl
        ? [item.coverUrl]
        : [];

  return {
    id: item.id,
    title: item.title,
    description: item.description,
    year: item.year,
    category: item.category?.name ?? null,
    techs: item.technologies.map((t) => t.name),
    images: urls.map((src, i) => ({
      src,
      alt: `Imagen ${i + 1} de ${item.title}`,
    })),
    demoUrl: item.demoUrl,
    repoUrl: item.repositoryUrl,
    team: (item.members ?? []).map((m) => ({
      name: `${m.firstName} ${m.lastName}`.trim(),
      // Enlace al perfil solo si el integrante hizo público su perfil.
      profileHref: m.profileIsPublic ? ROUTES.student(m.userId) : undefined,
    })),
    tutor: item.reviewer
      ? `${item.reviewer.firstName} ${item.reviewer.lastName}`.trim()
      : null,
  };
}

/** Devuelve null si no existe o no es público. `cache` evita pedirlo dos veces por request. */
export const getPublicProject = cache(
  async (id: string): Promise<ProjectDetailData | null> => {
    if (!/^\d+$/.test(id)) return null;

    const res = await fetch(`${API_BASE_URL}/projects/catalog/${id}`, {
      cache: 'no-store',
    });
    if (res.status === 404 || res.status === 400) return null;
    if (!res.ok) throw new Error(`Error al obtener el proyecto (${res.status})`);

    return mapProjectDetail((await res.json()) as PublicProjectDetailResponse);
  },
);