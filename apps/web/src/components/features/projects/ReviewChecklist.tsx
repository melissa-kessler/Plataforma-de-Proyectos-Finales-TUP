"use client";

import { Card } from "@/components/ui/Card";
import { Checkbox } from "@/components/ui/forms/Choice";

export type ChecklistItem = { id: string; label: string; checked: boolean };

/** Lista de validación del docente (autoría, autorización de código, enlaces, contenido, descripción). */
export function ReviewChecklist({
  items,
  onToggle,
  title = "Lista de validación",
}: {
  items: ChecklistItem[];
  onToggle: (id: string, checked: boolean) => void;
  title?: string;
}) {
  return (
    <Card padding="md">
      <h2 className="mb-4.5 text-[22px] font-bold">{title}</h2>
      <div className="flex flex-col gap-4">
        {items.map((it) => (
          <Checkbox
            key={it.id}
            label={it.label}
            checked={it.checked}
            onChange={(e) => onToggle(it.id, e.target.checked)}
            wrapperClassName="leading-normal"
          />
        ))}
      </div>
    </Card>
  );
}
