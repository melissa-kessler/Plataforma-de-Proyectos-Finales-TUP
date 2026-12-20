"use client";

import { cn } from "@/lib/cn";

export type FilterChipOption<V extends string> = { value: V; label: string; count?: number };

export type FilterChipsProps<V extends string> = {
  options: Array<FilterChipOption<V>>;
  value: V;
  onChange: (value: V) => void;
  label: string;
  className?: string;
};

/** Filtro de selección única en botones redondeados (tecnología, estado, rol, módulo…). */
export function FilterChips<V extends string>({ options, value, onChange, label, className }: FilterChipsProps<V>) {
  return (
    <div role="group" aria-label={label} className={cn("flex flex-wrap gap-2.5", className)}>
      {options.map((o) => {
        const active = o.value === value;
        return (
          <button
            key={o.value}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(o.value)}
            className={cn(
              "min-h-11 cursor-pointer rounded-full border-[1.5px] px-[18px] py-2.5 text-[15px] font-semibold transition-colors",
              active
                ? "border-brand bg-brand text-white"
                : "border-line-field bg-white text-ink-nav hover:border-brand hover:text-brand",
            )}
          >
            {o.label}
            {o.count !== undefined && ` · ${o.count}`}
          </button>
        );
      })}
    </div>
  );
}
