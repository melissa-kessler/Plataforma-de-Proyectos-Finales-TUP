"use client";

import { forwardRef, type InputHTMLAttributes, type ReactNode, type SelectHTMLAttributes, type TextareaHTMLAttributes } from "react";
import { FormField } from "./Field";
import { Input, Select, Textarea } from "./Input";

type Common = { label: ReactNode; hint?: ReactNode; error?: ReactNode; wrapperClassName?: string };

export type TextFieldProps = InputHTMLAttributes<HTMLInputElement> & Common;
/** Input con etiqueta, ayuda y error. */
export const TextField = forwardRef<HTMLInputElement, TextFieldProps>(function TextField(
  { label, hint, error, wrapperClassName, required, ...props },
  ref,
) {
  return (
    <FormField label={label} hint={hint} error={error} required={required} className={wrapperClassName}>
      {(c) => <Input ref={ref} required={required} {...props} {...c} />}
    </FormField>
  );
});

export type TextareaFieldProps = TextareaHTMLAttributes<HTMLTextAreaElement> & Common;
export const TextareaField = forwardRef<HTMLTextAreaElement, TextareaFieldProps>(function TextareaField(
  { label, hint, error, wrapperClassName, required, ...props },
  ref,
) {
  return (
    <FormField label={label} hint={hint} error={error} required={required} className={wrapperClassName}>
      {(c) => <Textarea ref={ref} required={required} {...props} {...c} />}
    </FormField>
  );
});

export type SelectFieldProps = Omit<SelectHTMLAttributes<HTMLSelectElement>, "children"> &
  Common & { options: Array<string | { value: string; label: string }> };
/** Select nativo con etiqueta. `options` acepta strings o { value, label }. */
export const SelectField = forwardRef<HTMLSelectElement, SelectFieldProps>(function SelectField(
  { label, hint, error, wrapperClassName, required, options, ...props },
  ref,
) {
  return (
    <FormField label={label} hint={hint} error={error} required={required} className={wrapperClassName}>
      {(c) => (
        <Select ref={ref} required={required} {...props} {...c}>
          {options.map((o) => {
            const opt = typeof o === "string" ? { value: o, label: o } : o;
            return (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            );
          })}
        </Select>
      )}
    </FormField>
  );
});
