"use client";

import { useState } from "react";
import { cn } from "@/lib/cn";
import { ProjectImage } from "@/components/ui/ProjectImage";

export type GalleryImage = { src?: string | null; alt?: string };

export type ProjectGalleryProps = {
  images: GalleryImage[];
  /** "detail": ficha pública (440px). "compact": pantalla de revisión (300px). */
  size?: "detail" | "compact";
  className?: string;
};

/** Imagen principal + miniaturas seleccionables. La primera imagen es la portada. */
export function ProjectGallery({ images, size = "detail", className }: ProjectGalleryProps) {
  const [active, setActive] = useState(0);
  const compact = size === "compact";
  const current = images[active] ?? images[0];

  return (
    <section aria-label="Galería" className={className}>
      <ProjectImage
        src={current?.src}
        alt={current?.alt ?? ""}
        label={active === 0 ? "Captura principal del proyecto" : `Vista ${active + 1}`}
        className={cn("rounded-card text-base", compact ? "h-[300px] rounded-xl" : "h-[440px]")}
      />
      {images.length > 1 && (
        <ul
          className={cn("mt-3.5 grid list-none gap-3.5 p-0", compact && "mt-3 gap-3")}
          style={{ gridTemplateColumns: `repeat(${Math.min(images.length, 5)}, minmax(0, 1fr))` }}
        >
          {images.map((img, i) => (
            <li key={i}>
              <button
                type="button"
                aria-label={`Ver imagen ${i + 1}`}
                aria-current={i === active}
                onClick={() => setActive(i)}
                className={cn(
                  "block w-full cursor-pointer overflow-hidden rounded-xl",
                  i === active && "outline-[3px] outline-offset-2 outline-brand",
                )}
              >
                <ProjectImage src={img.src} alt="" label={`Vista ${i + 1}`} className={compact ? "h-20" : "h-24"} />
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
