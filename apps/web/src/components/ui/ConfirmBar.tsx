import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import { Button } from "./Button";

export type ConfirmBarProps = {
  title: string;
  children?: ReactNode;
  confirmLabel?: string;
  cancelLabel?: string;
  onConfirm: () => void;
  onCancel: () => void;
  className?: string;
};

/**
 * Confirmación en línea para acciones sensibles (RF-010: ocultar o dar de baja un proyecto
 * exige confirmación explícita). Se renderiza condicionalmente sobre la tabla.
 */
export function ConfirmBar({
  title,
  children,
  confirmLabel = "Confirmar",
  cancelLabel = "Cancelar",
  onConfirm,
  onCancel,
  className,
}: ConfirmBarProps) {
  return (
    <div
      role="alertdialog"
      aria-label="Confirmar acción"
      className={cn(
        "flex flex-wrap items-center justify-between gap-4 rounded-card border-2 border-brand bg-brand-tint px-7 py-6",
        className,
      )}
    >
      <div className="flex-[1_1_360px]">
        <div className="text-xl font-bold">{title}</div>
        {children && <div className="mt-1 text-[15px] leading-normal text-ink-nav">{children}</div>}
      </div>
      <div className="flex gap-3">
        <Button variant="outline" onClick={onCancel}>
          {cancelLabel}
        </Button>
        <Button onClick={onConfirm}>{confirmLabel}</Button>
      </div>
    </div>
  );
}
