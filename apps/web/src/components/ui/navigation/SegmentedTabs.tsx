"use client";

import { cn } from "@/lib/cn";

export type SegmentedTabsProps<V extends string> = {
  options: Array<{ value: V; label: string; /** id del panel que controla */ controls?: string }>;
  value: V;
  onChange: (value: V) => void;
  label: string;
  className?: string;
};

/** Pestañas tipo "píldora" (Ingresar / Registrarme). El contenido lo renderiza quien la usa. */
export function SegmentedTabs<V extends string>({ options, value, onChange, label, className }: SegmentedTabsProps<V>) {
  return (
    <div role="tablist" aria-label={label} className={cn("flex gap-1.5 rounded-xl bg-brand-wash p-1.5", className)}>
      {options.map((o) => {
        const active = o.value === value;
        return (
          <button
            key={o.value}
            role="tab"
            type="button"
            aria-selected={active}
            aria-controls={o.controls}
            onClick={() => onChange(o.value)}
            className={cn(
              "min-h-12 flex-1 cursor-pointer rounded-lg text-base font-semibold transition-colors",
              active ? "bg-brand text-white" : "text-ink-nav hover:text-brand",
            )}
          >
            {o.label}
          </button>
        );
      })}
    </div>
  );
}
