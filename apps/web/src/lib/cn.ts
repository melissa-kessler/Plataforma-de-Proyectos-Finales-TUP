import { clsx, type ClassValue } from "clsx";
import { extendTailwindMerge } from "tailwind-merge";

// Le enseñamos a tailwind-merge los tokens propios (radios y sombras) para que
// `className` siempre pueda pisar los estilos base de un componente.
const twMerge = extendTailwindMerge({
  extend: {
    theme: {
      radius: ["field", "card", "panel"],
      shadow: ["lift", "auth", "pop"],
    },
  },
});

/** Une clases condicionales y resuelve conflictos de Tailwind (gana la última). */
export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}
