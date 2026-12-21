"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ROUTES } from "@/constants";
import { MAX_SKILL_FILTERS, buildStudentsUrl, parseSkills } from "@/lib/students-url";
import { Button } from "@/components/ui/Button";
import { SearchInput } from "@/components/ui/forms/SearchInput";
import { FilterMultiSelect } from "@/components/ui/navigation/FilterPanel";
import { Container } from "@/components/layout/Container";
import type { SkillOption } from "./types";

// Buscador y filtro por tecnologías del directorio
export function StudentSearchBar({ skillOptions = [] }: { skillOptions?: SkillOption[] }) {
  const router = useRouter();
  const params = useSearchParams();
  const urlSearch = params.get("search") ?? "";
  const skillsKey = params.get("skills") ?? "";
  const selected = parseSkills(skillsKey);

  const [value, setValue] = useState(urlSearch);

  useEffect(() => {
    if (value.trim() === urlSearch) return;
    const timer = setTimeout(() => {
      router.replace(buildStudentsUrl({ search: value.trim(), skills: parseSkills(skillsKey) }));
    }, 350);
    return () => clearTimeout(timer);
  }, [value, urlSearch, skillsKey, router]);

  // Opciones del dropdown
  const options = useMemo(() => {
    const names = new Map<string, string>();
    for (const o of skillOptions) names.set(o.name.toLowerCase(), o.name);
    for (const s of selected) if (!names.has(s.toLowerCase())) names.set(s.toLowerCase(), s);
    return [...names.values()]
      .sort((a, b) => a.localeCompare(b, "es", { sensitivity: "base" }))
      .map((name) => ({ value: name, label: name }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [skillOptions, skillsKey]);

  const selectedValues = selected.map(
    (s) => options.find((o) => o.value.toLowerCase() === s.toLowerCase())?.value ?? s,
  );

  function toggle(name: string) {
    const isOn = selected.some((s) => s.toLowerCase() === name.toLowerCase());
    const next = isOn
      ? selected.filter((s) => s.toLowerCase() !== name.toLowerCase())
      : [...selected, name].slice(0, MAX_SKILL_FILTERS);
    router.replace(buildStudentsUrl({ search: value.trim(), skills: next }));
  }

  function clearAll() {
    setValue("");
    router.replace(ROUTES.students);
  }

  const hasFilters = value.trim() !== "" || selected.length > 0;

  return (
    <div className="border-b border-line-soft bg-white">
      <Container className="py-4">
        <div className="flex flex-wrap items-end gap-x-4 gap-y-3">
          <div className="w-full sm:max-w-[520px] sm:flex-1">
            <SearchInput
              aria-label="Buscar estudiante por nombre o puesto"
              placeholder="Buscar por nombre o puesto (ej. Desarrollador Frontend)"
              value={value}
              onChange={(e) => setValue(e.target.value)}
            />
          </div>

          {options.length > 0 && (
            <div className="w-full sm:w-[280px]">
              <FilterMultiSelect
                label="" // Tecnologías y habilidades
                placeholder="Todas las habilidades"
                options={options}
                selectedValues={selectedValues}
                onToggle={toggle}
              />
            </div>
          )}

          {hasFilters && (
            <Button variant="ghost" size="sm" className="text-brand" onClick={clearAll}>
              Limpiar filtros
            </Button>
          )}
        </div>
      </Container>
    </div>
  );
}