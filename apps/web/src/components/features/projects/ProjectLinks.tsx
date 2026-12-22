import { GithubIcon } from "@/components/ui/icons";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";

export type ProjectLinksProps = {
  demoUrl?: string | null;
  /**
   * Repositorio de código. IMPORTANTE (RF-013): pasalo SOLO si los autores declararon
   * autorización para publicar el código; si no, dejalo undefined y el botón no se muestra.
   */
  repoUrl?: string | null;
  note?: string;
};

/** Tarjeta con los enlaces externos del proyecto: demo en producción y repositorio. */
export function ProjectLinks({
  demoUrl,
  repoUrl,
  note = "El código se aloja en un repositorio externo. La plataforma solo guarda el enlace.",
}: ProjectLinksProps) {
  if (!demoUrl && !repoUrl) return null;
  return (
    <Card padding="md" className="flex flex-col gap-3.5">
      <h2 className="mb-1.5 text-xl font-bold">Enlaces</h2>
      {demoUrl && (
        <Button href={demoUrl} rightIcon={<span aria-hidden="true">↗</span>}>
          Ver demo en producción
        </Button>
      )}
      {repoUrl && (
        <Button href={repoUrl} variant="outline" leftIcon={<GithubIcon />}>
          Repositorio en GitHub
        </Button>
      )}
      {repoUrl && <p className="text-[13px] leading-normal text-ink-muted">{note}</p>}
    </Card>
  );
}
