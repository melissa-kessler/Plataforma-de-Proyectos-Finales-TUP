import { cn } from "@/lib/cn";
import { AppLink } from "@/components/ui/AppLink";
import { cardStyles } from "@/components/ui/Card";
import { ProjectImage } from "@/components/ui/ProjectImage";
import { TechChips } from "./TechChips";
import type { ProjectSummary } from "./types";

/**
 * - featured: inicio (imagen alta, pie con autor y carrera)
 * - catalog:  catálogo (pie con carrera · año)
 * - compact:  "Más proyectos" (solo título y tecnologías)
 * - row:      horizontal, para el portafolio de un estudiante
 */
export type ProjectCardVariant = "featured" | "catalog" | "compact" | "row";

export type ProjectCardProps = {
  project: ProjectSummary;
  variant?: ProjectCardVariant;
  className?: string;
};

export function ProjectCard({ project, variant = "catalog", className }: ProjectCardProps) {
  const { title, summary, techs, author, year, coverUrl, href } = project;
  const link = cn(cardStyles({ lift: true }), "overflow-hidden", className);

  if (variant === "row") {
    return (
      <AppLink href={href} className={cn(link, "flex flex-col sm:flex-row")}>
        <div className="relative aspect-video w-full shrink-0 overflow-hidden sm:aspect-auto sm:min-h-[210px] sm:w-[260px] md:w-[280px]">
          <ProjectImage
            src={coverUrl}
            alt={`Portada de ${title}`}
            className="absolute inset-0 h-full w-full"
          />
        </div>
        <div className="flex min-w-0 flex-1 flex-col gap-3 p-6 md:p-7">
          <TechChips techs={techs} />
          <h3 className="text-2xl leading-tight font-bold">{title}</h3>
          <p className="text-base leading-[1.55] text-ink-muted">{summary}</p>
          <span className="mt-auto pt-1 text-[15px] font-semibold text-brand">
            Ver proyecto ↗
          </span>
        </div>
      </AppLink>
    );
  }

  if (variant === "compact") {
    return (
      <AppLink href={href} className={cn(link, "flex flex-col")}>
        <ProjectImage src={coverUrl} alt={`Portada de ${title}`} className="h-35" />
        <div className="flex flex-col gap-2 p-5">
          <h3 className="text-lg leading-tight font-bold">{title}</h3>
          <p className="text-sm text-ink-muted">{techs.join(" · ")}</p>
        </div>
      </AppLink>
    );
  }

  const featured = variant === "featured";
  return (
    <AppLink href={href} className={cn(link, "flex flex-col")}>
      <ProjectImage src={coverUrl} alt={`Portada de ${title}`} className={featured ? "h-[200px]" : "h-40"} />
      <div className={cn("flex flex-1 flex-col", featured ? "gap-3 p-6" : "gap-2.5 p-5")}>
        <TechChips techs={techs} className={featured ? "gap-2" : "gap-1.5"} />
        <h3 className={cn("leading-tight font-bold", featured ? "text-[22px]" : "text-[19px]")}>{title}</h3>
        <p className={cn("line-clamp-3 leading-normal text-ink-muted", featured ? "text-base" : "text-[15px]")}>{summary}</p>
        <div className="mt-auto flex justify-between gap-2 border-t border-line-soft pt-3 text-sm text-ink-muted">
          <span>{author}</span>
          <span className="font-semibold whitespace-nowrap text-brand">
            {year ? year : ""}
          </span>
        </div>
      </div>
    </AppLink>
  );
}
