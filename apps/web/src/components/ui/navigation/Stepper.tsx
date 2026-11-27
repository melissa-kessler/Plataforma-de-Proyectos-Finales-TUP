import { CheckIcon } from "@/components/ui/icons";
import { cn } from "@/lib/cn";

export type StepperItem = { title: string; text?: string };

export type StepperProps = {
  items: StepperItem[];
  /** Índice (desde 0) del paso actual. Los anteriores se marcan como completos. */
  current?: number;
  className?: string;
};

/** Lista vertical de pasos: "Camino a la publicación" (En revisión → Dictamen → Aviso → Publicado). */
export function Stepper({ items, current = 0, className }: StepperProps) {
  return (
    <ol className={cn("m-0 flex list-none flex-col gap-5 p-0", className)}>
      {items.map((item, i) => {
        const done = i < current;
        const active = i === current;
        return (
          <li key={item.title} aria-current={active ? "step" : undefined} className="flex items-start gap-3.5">
            <span
              aria-hidden="true"
              className={cn(
                "flex size-7 shrink-0 items-center justify-center rounded-full border-2 border-brand text-[13px] font-bold",
                done || active ? "bg-brand text-white" : "bg-white text-brand",
              )}
            >
              {done ? <CheckIcon size={14} /> : i + 1}
            </span>
            <span>
              <span className="block text-base font-semibold">{item.title}</span>
              {item.text && <span className="mt-0.5 block text-sm leading-normal text-ink-muted">{item.text}</span>}
            </span>
          </li>
        );
      })}
    </ol>
  );
}
