import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import { Card } from "@/components/ui/Card";

/** Tarjeta con título: Equipo, Ficha del proyecto, Datos del envío… */
export function InfoCard({
  title,
  children,
  className,
  tone,
}: {
  title: string;
  children: ReactNode;
  className?: string;
  tone?: "default" | "tint";
}) {
  return (
    <Card padding="md" tone={tone} className={cn("flex flex-col gap-4", className)}>
      <h2 className="text-xl font-bold">{title}</h2>
      {children}
    </Card>
  );
}

export type DefinitionItem = { label: string; value: ReactNode };

/** Lista etiqueta → valor alineada a los extremos. */
export function DefinitionList({ items, className }: { items: DefinitionItem[]; className?: string }) {
  return (
    <dl className={cn("m-0 flex flex-col gap-3.5 text-[15px]", className)}>
      {items.map((it) => (
        <div key={it.label} className="flex justify-between gap-3">
          <dt className="text-ink-muted">{it.label}</dt>
          <dd className="m-0 text-right font-bold">{it.value}</dd>
        </div>
      ))}
    </dl>
  );
}
