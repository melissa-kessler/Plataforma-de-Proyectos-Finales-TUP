import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

export type AlertTone = "success" | "error" | "warning" | "neutral" | "note";

const TONES: Record<AlertTone, string> = {
  success: "bg-approved-bg text-approved-fg",
  error: "bg-observed-bg text-observed-fg",
  warning: "bg-review-bg text-review-fg",
  neutral: "bg-rejected-bg text-rejected-fg",
  note: "border border-line bg-brand-wash text-ink-nav",
};

export type AlertProps = {
  tone?: AlertTone;
  /** "md": banner de resultado. "sm": recuadro informativo. */
  size?: "md" | "sm";
  title?: ReactNode;
  children?: ReactNode;
  role?: "status" | "alert";
  className?: string;
};

/** Banner / recuadro de mensaje: dictamen emitido, cuenta creada, avisos informativos. */
export function Alert({ tone = "note", size, title, children, role, className }: AlertProps) {
  const sm = (size ?? (tone === "note" ? "sm" : "md")) === "sm";
  return (
    <div
      role={role ?? (tone === "error" ? "alert" : tone === "note" ? undefined : "status")}
      className={cn(
        TONES[tone],
        sm ? "rounded-card px-6 py-5 text-sm leading-relaxed" : "rounded-[14px] px-6 py-5 text-[17px] leading-normal",
        className,
      )}
    >
      {title && <b className={cn(tone === "note" && "text-ink")}>{title} </b>}
      {children}
    </div>
  );
}
