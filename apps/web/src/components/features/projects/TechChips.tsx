import { cn } from "@/lib/cn";
import { Chip, type ChipSize, type ChipVariant } from "@/components/ui/Chip";

/** Lista de tecnologías como chips. */
export function TechChips({
  techs,
  size = "sm",
  variant = "soft",
  className,
}: {
  techs: string[];
  size?: ChipSize;
  variant?: ChipVariant;
  className?: string;
}) {
  if (techs.length === 0) return null;
  return (
    <ul aria-label="Tecnologías" className={cn("m-0 flex list-none flex-wrap gap-2 p-0", className)}>
      {techs.map((t) => (
        <li key={t}>
          <Chip size={size} variant={variant}>
            {t}
          </Chip>
        </li>
      ))}
    </ul>
  );
}
