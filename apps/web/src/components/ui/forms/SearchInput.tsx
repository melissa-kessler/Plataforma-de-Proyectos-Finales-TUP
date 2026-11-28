import { forwardRef, type InputHTMLAttributes } from "react";
import { SearchIcon } from "@/components/ui/icons";
import { cn } from "@/lib/cn";
import { Input } from "./Input";

export type SearchInputProps = Omit<InputHTMLAttributes<HTMLInputElement>, "type" | "size"> & {
  /** "lg": alto 56px y sin borde, para el buscador del hero. */
  size?: "md" | "lg";
};

/** Campo de búsqueda con lupa. Siempre pasá `aria-label` (no tiene etiqueta visible). */
export const SearchInput = forwardRef<HTMLInputElement, SearchInputProps>(function SearchInput(
  { size = "md", className, "aria-label": ariaLabel = "Buscar", ...props },
  ref,
) {
  return (
    <div className="relative min-w-0">
      <SearchIcon className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-placeholder-ink" />
      <Input
        ref={ref}
        type="search"
        aria-label={ariaLabel}
        className={cn("pl-[46px]", size === "lg" && "min-h-14 border-transparent", className)}
        {...props}
      />
    </div>
  );
});
