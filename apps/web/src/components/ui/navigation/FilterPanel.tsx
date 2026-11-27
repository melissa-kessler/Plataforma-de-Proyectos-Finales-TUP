import type { ReactNode, SelectHTMLAttributes } from "react";
import { cn } from "@/lib/cn";
import { Select } from "@/components/ui/forms/Input";
import { OptionGroup } from "@/components/ui/forms/Choice";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Eyebrow } from "@/components/ui/Eyebrow";

/** Panel lateral de filtros del catálogo (RF-014). */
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
