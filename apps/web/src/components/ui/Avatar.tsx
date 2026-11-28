import { cn } from "@/lib/cn";
import { getInitials } from "@/lib/initials";

export type AvatarSize = "sm" | "md" | "lg";
export type AvatarTone = "soft" | "brand" | "white";

const SIZES: Record<AvatarSize, string> = {
  sm: "size-10 text-sm",
  md: "size-12 text-base",
  lg: "size-[136px] text-5xl",
};
const TONES: Record<AvatarTone, string> = {
  soft: "bg-brand-tint text-brand-ink",
  brand: "bg-brand text-white",
  white: "bg-white text-brand-deep ring-[6px] ring-white/25",
};

export type AvatarProps = { name: string; size?: AvatarSize; tone?: AvatarTone; className?: string };

/** Avatar con iniciales (decorativo: el nombre siempre debe aparecer al lado). */
export function Avatar({ name, size = "md", tone = "soft", className }: AvatarProps) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "inline-flex shrink-0 items-center justify-center rounded-full font-bold",
        SIZES[size],
        TONES[tone],
        className,
      )}
    >
      {getInitials(name)}
    </span>
  );
}
