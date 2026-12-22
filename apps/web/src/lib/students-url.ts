import { ROUTES } from "@/constants";

export const MAX_SKILL_FILTERS = 10;

export function parseSkills(raw?: string | null): string[] {
  if (!raw) return [];
  const seen = new Set<string>();
  const out: string[] = [];
  for (const part of raw.split(",")) {
    const skill = part.trim();
    const key = skill.toLowerCase();
    if (!skill || seen.has(key)) continue;
    seen.add(key);
    out.push(skill);
  }
  return out.slice(0, MAX_SKILL_FILTERS);
}

/** Arma la URL del directorio conservando búsqueda, tecnologías y página. */
export function buildStudentsUrl({ search, skills, page }: { search?: string; skills?: string[]; page?: number }): string {
  const qs = new URLSearchParams();
  if (search) qs.set("search", search);
  if (skills?.length) qs.set("skills", skills.join(","));
  if (page && page > 1) qs.set("page", String(page));
  const query = qs.toString();
  return query ? `${ROUTES.students}?${query}` : ROUTES.students;
}