import type { ReactNode } from "react";
import { CheckIcon } from "@/components/ui/icons";

export type SplitAuthLayoutProps = {
  title: string;
  description: string;
  points?: string[];
  /** Tarjeta del formulario (derecha). */
  children: ReactNode;
};

/** Pantalla dividida (va dentro de <SiteLayout>) de ingreso/registro: mensaje de marca a la izquierda, formulario a la derecha. */
export function SplitAuthLayout({ title, description, points = [], children }: SplitAuthLayoutProps) {
  return (
    <div className="flex min-h-[820px] flex-wrap">
      <section className="flex min-w-0 flex-[1_1_520px] flex-col justify-center bg-hero px-8 py-16 text-white lg:px-16 lg:py-[72px]">
        <h1 className="text-5xl leading-[1.1] font-bold tracking-[-1.2px]">{title}</h1>
        <p className="mt-5 max-w-[560px] text-[22px] leading-[1.55] text-white/90">{description}</p>
        {points.length > 0 && (
          <ul className="mt-10 flex list-none flex-col gap-[18px] p-0 text-lg">
            {points.map((p) => (
              <li key={p} className="flex items-center gap-3.5">
                <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-white/20">
                  <CheckIcon size={16} />
                </span>
                {p}
              </li>
            ))}
          </ul>
        )}
      </section>
      <section className="flex min-w-0 flex-[1_1_520px] items-center justify-center bg-brand-wash px-8 py-14">{children}</section>
    </div>
  );
}
