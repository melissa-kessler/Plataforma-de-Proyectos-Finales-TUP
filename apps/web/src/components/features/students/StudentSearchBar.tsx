"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ROUTES } from "@/constants";
import { cn } from "@/lib/cn";
import { MAX_SKILL_FILTERS, buildStudentsUrl, parseSkills } from "@/lib/students-url";
import { Button } from "@/components/ui/Button";
import { SearchInput } from "@/components/ui/forms/SearchInput";
import { Container } from "@/components/layout/Container";
import type { SkillOption } from "./types";

const VISIBLE_SKILLS = 12;

/**
 * Buscador y filtro por tecnologías del directorio. Todo vive en la URL
 * (`?search=&skills=&page=`): cualquier cambio vuelve a la página 1.
 */
export function StudentSearchBar({ skillOptions = [] }: { skillOptions?: SkillOption[] }) {
  const router = useRouter();
  const params = useSearchParams();
  const urlSearch = params.get("search") ?? "";
  const skillsKey = params.get("skills") ?? "";
  const selected = parseSkills(skillsKey);

  const [value, setValue] = useState(urlSearch);
  const [showAll, setShowAll] = useState(false);

  useEffect(() => {
    if (value.trim() === urlSearch) return;
    const timer = setTimeout(() => {
      router.replace(buildStudentsUrl({ search: value.trim(), skills: parseSkills(skillsKey) }));
    }, 350);
    return () => clearTimeout(timer);
  }, [value, urlSearch, skillsKey, router]);

  const isSelected = (name: string) => selected.some((s) => s.toLowerCase() === name.toLowerCase());

  function toggle(name: string) {
    const next = isSelected(name)
      ? selected.filter((s) => s.toLowerCase() !== name.toLowerCase())
      : [...selected, name].slice(0, MAX_SKILL_FILTERS);
    router.replace(buildStudentsUrl({ search: value.trim(), skills: next }));
  }

  function clearAll() {
    setValue("");
    router.replace(ROUTES.students);
  }

  const extra = selected.filter((s) => !skillOptions.some((o) => o.name.toLowerCase() === s.toLowerCase()));
  const chips: SkillOption[] = [...extra.map((name) => ({ name, count: 0 })), ...skillOptions];
  const visible = chips.filter((c, i) => showAll || i < VISIBLE_SKILLS || isSelected(c.name));
  const hiddenCount = chips.length - visible.length;
  const hasFilters = value.trim() !== "" || selected.length > 0;

  return (
    <div className="border-b border-line-soft bg-white">
      <Container className="flex flex-col gap-4 py-4">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-3">
          <div className="w-full sm:max-w-[520px] sm:flex-1">
            <SearchInput
              aria-label="Buscar estudiante por nombre o puesto"
              placeholder="Buscar por nombre o puesto (ej. Desarrollador Frontend)"
              value={value}
              onChange={(e) => setValue(e.target.value)}
            />
          </div>
          {hasFilters && (
            <Button variant="ghost" size="sm" className="text-brand" onClick={clearAll}>
              Limpiar filtros
            </Button>
          )}
        </div>

        {chips.length > 0 && (
          <div role="group" aria-label="Filtrar por tecnología o habilidad" className="flex flex-col gap-2.5">
            <p className="text-sm font-semibold text-ink-muted">Tecnologías y habilidades</p>
            <ul className="m-0 flex list-none flex-wrap gap-2 p-0">
              {visible.map((c) => {
                const on = isSelected(c.name);
                return (
                  <li key={c.name}>
                    <button
                      type="button"
                      aria-pressed={on}
                      onClick={() => toggle(c.name)}
                      className={cn(
                        "inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand",
                        on
                          ? "border-brand bg-brand text-white"
                          : "border-transparent bg-brand-tint text-brand-ink hover:border-brand/40",
                      )}
                    >
                      {c.name}
                      {c.count > 0 && (
                        <span className={cn("text-[13px] font-medium", on ? "text-white/80" : "text-brand-ink/60")}>
                          {c.count}
                        </span>
                      )}
                    </button>
                  </li>
                );
              })}
              {(hiddenCount > 0 || showAll) && chips.length > VISIBLE_SKILLS && (
                <li>
                  <button
                    type="button"
                    onClick={() => setShowAll((v) => !v)}
                    className="cursor-pointer rounded-full px-3 py-1.5 text-sm font-semibold text-brand hover:underline"
                  >
                    {showAll ? "Ver menos" : `Ver todas (+${hiddenCount})`}
                  </button>
                </li>
              )}
            </ul>
          </div>
        )}
      </Container>
    </div>
  );
}