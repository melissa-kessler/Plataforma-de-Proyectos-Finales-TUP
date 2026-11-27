import { cn } from "@/lib/cn";

export type ProjectImageProps = {
  src?: string | null;
  alt?: string;
  /** Texto que se muestra en el placeholder rayado cuando no hay imagen. */
  label?: string;
  className?: string;
};

/**
 * Imagen de proyecto con placeholder rayado si no hay archivo.
 * Dale el tamaño por className (ej. "h-40"). Para optimizar con next/image,
 * reemplazá el <img> en este único lugar.
 */
export function ProjectImage({ src, alt = "", label = "Imagen del proyecto", className }: ProjectImageProps) {
  if (src) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img src={src} alt={alt} loading="lazy" className={cn("block w-full object-cover", className)} />
    );
  }
  return (
    <div
      role="img"
      aria-label={alt || label}
      className={cn(
        "flex w-full items-center justify-center bg-placeholder text-center text-[13px] font-medium text-placeholder-ink",
        className,
      )}
    >
      {label}
    </div>
  );
}
