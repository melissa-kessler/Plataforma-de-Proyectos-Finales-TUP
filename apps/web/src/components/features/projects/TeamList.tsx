import { Avatar } from "@/components/ui/Avatar";
import { Button } from "@/components/ui/Button";

export type TeamMember = {
  name: string;
  role?: string;
  /**
   * Ruta al perfil público del integrante (ej. `/estudiantes/:id`).
   * Pasalo SOLO si su perfil es público: si no viene, no se muestra el botón "Ver perfil".
   */
  profileHref?: string;
};

/** Integrantes del proyecto. Cada uno con perfil público tiene un botón "Ver perfil". */
export function TeamList({ members }: { members: TeamMember[] }) {
  return (
    <ul className="m-0 flex list-none flex-col gap-4 p-0">
      {members.map((m, i) => (
        <li key={`${m.name}-${i}`} className="flex items-center gap-3.5">
          <Avatar name={m.name} />
          <span className="min-w-0 flex-1">
            <span className="block text-base font-semibold">{m.name}</span>
            {m.role && <span className="block text-sm text-ink-muted">{m.role}</span>}
          </span>
          {m.profileHref && (
            <Button
              href={m.profileHref}
              variant="outline"
              size="sm"
              className="shrink-0 px-3.5"
              aria-label={`Ver perfil de ${m.name}`}
            >
              Ver perfil
            </Button>
          )}
        </li>
      ))}
    </ul>
  );
}
