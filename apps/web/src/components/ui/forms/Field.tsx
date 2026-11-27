"use client";

import { useId, type HTMLAttributes, type LabelHTMLAttributes, type ReactNode } from "react";
import { cn } from "@/lib/cn";

export function Label({ className, ...props }: LabelHTMLAttributes<HTMLLabelElement>) {
  // eslint-disable-next-line jsx-a11y/label-has-associated-control
  return <label className={cn("mb-2 block text-[15px] font-semibold", className)} {...props} />;
}

export function Hint({ className, ...props }: HTMLAttributes<HTMLParagraphElement>) {
  return <p className={cn("mt-1.5 text-[13px] text-ink-muted", className)} {...props} />;
}

export function FieldError({ className, ...props }: HTMLAttributes<HTMLParagraphElement>) {
  return <p role="alert" className={cn("mt-2.5 text-sm font-semibold text-brand-dark", className)} {...props} />;
}

export type FieldControlProps = {
  id: string;
  "aria-describedby"?: string;
  "aria-invalid"?: true;
};

export type FormFieldProps = {
  label: ReactNode;
  hint?: ReactNode;
  error?: ReactNode;
  required?: boolean;
  className?: string;
  /** Render prop: recibe id y atributos ARIA que hay que pasarle al control. */
  children: (control: FieldControlProps) => ReactNode;
};

/**
 * Etiqueta + control + ayuda + error, con ids y ARIA conectados.
 *   <FormField label="Título" error={err}>{(c) => <Input {...c} />}</FormField>
 * Para los casos comunes usá <TextField />, <TextareaField /> o <SelectField />.
 */
export function FormField({ label, hint, error, required, className, children }: FormFieldProps) {
  const uid = useId();
  const id = `f-${uid}`;
  const describedBy = [hint ? `${id}-hint` : null, error ? `${id}-err` : null].filter(Boolean).join(" ") || undefined;
  return (
    <div className={className}>
      <Label htmlFor={id}>
        {label}
        {required && (
          <span aria-hidden="true" className="text-brand">
            {" "}
            *
          </span>
        )}
      </Label>
      {children({ id, "aria-describedby": describedBy, "aria-invalid": error ? true : undefined })}
      {hint && !error && <Hint id={`${id}-hint`}>{hint}</Hint>}
      {error && <FieldError id={`${id}-err`}>{error}</FieldError>}
    </div>
  );
}
