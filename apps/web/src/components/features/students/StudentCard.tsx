import { Avatar } from "@/components/ui/Avatar";
import { Button } from "@/components/ui/Button";
import { cardStyles } from "@/components/ui/Card";
import { cn } from "@/lib/cn";
import type { StudentSummary } from "./types";

export function StudentCard({ student, className }: { student: StudentSummary; className?: string }) {
  return (
    <li className={cn(cardStyles({ lift: true }), "flex items-center gap-4 px-5 py-4", className)}>
      <Avatar name={student.name} />
      <div className="min-w-0 flex-1">
        <p className="text-lg leading-snug font-semibold break-words">{student.name}</p>
        <p className="text-sm break-words text-ink-muted">{student.position || "Estudiante"}</p>
      </div>
      <Button
        href={student.href}
        variant="outline"
        size="sm"
        className="shrink-0 px-3.5"
        aria-label={`Ver perfil de ${student.name}`}
      >
        Ver perfil
      </Button>
    </li>
  );
}