import { AppLink } from "@/components/ui/AppLink";
import { Avatar } from "@/components/ui/Avatar";

export type TeamMember = { name: string; role?: string; href?: string };

/** Integrantes del proyecto con enlace opcional a su portafolio. */
export function TeamList({ members }: { members: TeamMember[] }) {
  return (
    <ul className="m-0 flex list-none flex-col gap-4 p-0">
      {members.map((m, i) => {
        const body = (
          <>
            <Avatar name={m.name} />
            <span>
              <span className="block text-base font-semibold">{m.name}</span>
              {m.role && <span className="block text-sm text-ink-muted">{m.role}</span>}
            </span>
          </>
        );
        return (
          <li key={`${m.name}-${i}`}>
            {m.href ? (
              <AppLink href={m.href} className="flex items-center gap-3.5 hover:underline">
                {body}
              </AppLink>
            ) : (
              <div className="flex items-center gap-3.5">{body}</div>
            )}
          </li>
        );
      })}
    </ul>
  );
}
