"use client";

import {
  useEffect,
  useRef,
  useState,
  type ReactNode,
  type SelectHTMLAttributes,
} from "react";
import { cn } from "@/lib/cn";
import { Select } from "@/components/ui/forms/Input";
import { Checkbox, OptionGroup } from "@/components/ui/forms/Choice";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Eyebrow } from "@/components/ui/Eyebrow";

/** Panel lateral de filtros del catálogo */
export function FilterPanel({
  children,
  onClear,
  title = "Filtros",
  className,
}: {
  children: ReactNode;
  onClear?: () => void;
  title?: string;
  className?: string;
}) {
  return (
    <Card as="aside" aria-label={title} className={cn("flex flex-col gap-7 p-6", className)}>
      <h2 className="text-xl font-bold">{title}</h2>
      {children}
      {onClear && (
        <Button variant="outline" onClick={onClear}>
          Limpiar filtros
        </Button>
      )}
    </Card>
  );
}

/** Grupo de radios/checkboxes dentro del panel, con leyenda rosa. */
export function FilterGroup({ legend, children }: { legend: string; children: ReactNode }) {
  return (
    <OptionGroup legend={legend} legendStyle="eyebrow" className="gap-1.5">
      {children}
    </OptionGroup>
  );
}

/** Select con rótulo rosa dentro del panel. */
export function FilterSelect({
  label,
  id,
  options,
  ...props
}: { label: string; id: string; options: string[] } & Omit<SelectHTMLAttributes<HTMLSelectElement>, "children">) {
  return (
    <div>
      <Eyebrow as="label" variant="label" htmlFor={id} className="mb-2.5 block">
        {label}
      </Eyebrow>
      <Select id={id} {...props}>
        {options.map((o) => (
          <option key={o}>{o}</option>
        ))}
      </Select>
    </div>
  );
}

export interface FilterMultiSelectOption {
  value: number;
  label: string;
}

/** Dropdown con checkboxes internos para filtros de selección múltiple. */
export function FilterMultiSelect({
  label,
  placeholder = "Todos",
  options,
  selectedValues,
  onToggle,
}: {
  label: string;
  placeholder?: string;
  options: FilterMultiSelectOption[];
  selectedValues: number[];
  onToggle: (value: number) => void;
}) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [open]);

  const selectedLabels = options
    .filter((o) => selectedValues.includes(o.value))
    .map((o) => o.label);

  const triggerText =
    selectedLabels.length === 0
      ? placeholder
      : selectedLabels.length === 1
        ? selectedLabels[0]
        : `${selectedLabels.length} seleccionados`;

  return (
    <div ref={containerRef} className="relative">
      <Eyebrow as="span" variant="label" className="mb-2.5 block">
        {label}
      </Eyebrow>

      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((prev) => !prev)}
        className="flex min-h-11 w-full cursor-pointer items-center justify-between gap-2 rounded-xl border border-line-field bg-white px-3.5 py-2 text-left text-sm text-ink-nav transition-colors hover:border-brand focus:border-brand focus:outline-none"
      >
        <span className={cn("truncate", selectedLabels.length === 0 && "text-ink-muted")}>
          {triggerText}
        </span>
        <span aria-hidden="true" className="text-xs text-ink-muted">
          {open ? "▲" : "▼"}
        </span>
      </button>

      {open && (
        <div className="absolute z-20 mt-1.5 max-h-60 w-full overflow-y-auto rounded-xl border border-line-field bg-white p-3 shadow-lg">
          <div className="flex flex-col gap-2">
            {options.map((opt) => (
              <Checkbox
                key={opt.value}
                label={opt.label}
                checked={selectedValues.includes(opt.value)}
                onChange={() => onToggle(opt.value)}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}