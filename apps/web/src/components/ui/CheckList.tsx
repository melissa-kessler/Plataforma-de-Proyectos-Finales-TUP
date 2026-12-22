import { cn } from "@/lib/cn";
import { CheckIcon } from "@/components/ui/icons";

/** Lista de puntos con tilde, en tarjetas de a dos columnas (ej. "Funcionalidades principales"). */
export function CheckList({ items, className }: { items: string[]; className?: string }) {
  if (items.length === 0) return null;
  return (
    <ul className={cn("m-0 grid list-none grid-cols-1 gap-3.5 p-0 sm:grid-cols-2", className)}>
      {items.map((item) => (
        <li key={item} className="flex items-start gap-3 rounded-field border border-line bg-white px-[18px] py-4">
          <span aria-hidden="true" className="mt-px grid size-6 shrink-0 place-items-center rounded-md bg-brand-tint text-brand">
            <CheckIcon className="size-3.5" />
          </span>
          <span className="text-base leading-normal">{item}</span>
        </li>
      ))}
    </ul>
  );
}
