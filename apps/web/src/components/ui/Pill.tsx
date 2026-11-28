import type { ReactNode } from "react";
import { PROJECT_STATUS, type ProjectStatus, type StatusTone } from "@/constants";
import { cn } from "@/lib/cn";

export type PillTone = StatusTone;
export type PillSize = "md" | "lg";

const TONES: Record<PillTone, string> = {
  review: "bg-review-bg text-review-fg",
  observed: "bg-observed-bg text-observed-fg",
  approved: "bg-approved-bg text-approved-fg",
  rejected: "bg-rejected-bg text-rejected-fg",
  neutral: "bg-rejected-bg text-rejected-fg",
  brand: "bg-brand-tint text-brand-ink",
};

const SIZES: Record<PillSize, string> = {
  md: "px-3 py-[5px] text-[13px]",
  lg: "px-4 py-2 text-sm",
};

export type PillProps = { tone?: PillTone; size?: PillSize; children: ReactNode; className?: string };

/** Insignia de estado (tablas, encabezados). Para estados de proyecto usá <StatusPill />. */
export function Pill({ tone = "neutral", size = "md", children, className }: PillProps) {
  return (
    <span className={cn("inline-flex items-center rounded-full font-bold", TONES[tone], SIZES[size], className)}>
      {children}
    </span>
  );
}

export { PROJECT_STATUS, type ProjectStatus };

/** Estado de revisión de un proyecto (RF-007, RF-008, RF-010). */
export function StatusPill({ status, size, className }: { status: ProjectStatus; size?: PillSize; className?: string }) {
  const meta = PROJECT_STATUS[status];
  return (
    <Pill tone={meta.tone} size={size} className={className}>
      {meta.label}
    </Pill>
  );
}
