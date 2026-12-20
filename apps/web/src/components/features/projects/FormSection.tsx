"use client";

import { useId, type ReactNode } from "react";
import { Card } from "@/components/ui/Card";
import { NumberBadge } from "@/components/ui/Badges";

/** Sección numerada del formulario de carga de proyecto (1 Datos · 2 Tecnologías · 3 Imágenes · 4 Autorización). */
export function FormSection({ n, title, children }: { n: number; title: string; children: ReactNode }) {
  const id = useId();
  return (
    <Card as="section" padding="lg" aria-labelledby={id} className="flex flex-col gap-[22px]">
      <div className="flex items-center gap-4">
        <NumberBadge n={n} />
        <h2 id={id} className="text-[26px] font-bold tracking-[-0.4px]">
          {title}
        </h2>
      </div>
      {children}
    </Card>
  );
}
