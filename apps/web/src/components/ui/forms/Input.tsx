import { forwardRef, type InputHTMLAttributes, type SelectHTMLAttributes, type TextareaHTMLAttributes } from "react";
import { cn } from "@/lib/cn";

/** Clases base de cualquier control de formulario (input, textarea, select). */
export const fieldStyles =
  "w-full rounded-field border-[1.5px] border-line-field bg-white px-3.5 py-3 text-base text-ink placeholder:text-ink-muted/70 focus:outline-2 focus:outline-offset-1 focus:outline-brand aria-[invalid=true]:border-brand-dark disabled:cursor-not-allowed disabled:bg-brand-wash";

export const Input = forwardRef<HTMLInputElement, InputHTMLAttributes<HTMLInputElement>>(function Input(
  { className, ...props },
  ref,
) {
  return <input ref={ref} className={cn(fieldStyles, "min-h-12", className)} {...props} />;
});

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaHTMLAttributes<HTMLTextAreaElement>>(function Textarea(
  { className, rows = 4, ...props },
  ref,
) {
  return <textarea ref={ref} rows={rows} className={cn(fieldStyles, "resize-y leading-[1.55]", className)} {...props} />;
});

export const Select = forwardRef<HTMLSelectElement, SelectHTMLAttributes<HTMLSelectElement>>(function Select(
  { className, ...props },
  ref,
) {
  return <select ref={ref} className={cn(fieldStyles, "min-h-12", className)} {...props} />;
});
