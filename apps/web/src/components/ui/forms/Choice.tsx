import { forwardRef, type InputHTMLAttributes, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import { Eyebrow } from "@/components/ui/Eyebrow";

type ChoiceProps = Omit<InputHTMLAttributes<HTMLInputElement>, "type"> & { label: ReactNode; wrapperClassName?: string };

const wrapper = "flex cursor-pointer items-start gap-3 text-base leading-[1.55]";
const control = "mt-0.5 size-5 shrink-0 cursor-pointer accent-brand";

/** Casilla de verificación con etiqueta clickeable. */
export const Checkbox = forwardRef<HTMLInputElement, ChoiceProps>(function Checkbox(
  { label, className, wrapperClassName, ...props },
  ref,
) {
  return (
    <label className={cn(wrapper, wrapperClassName)}>
      <input ref={ref} type="checkbox" className={cn(control, className)} {...props} />
      <span>{label}</span>
    </label>
  );
});

/** Botón de opción. Agrupalos con <OptionGroup> y el mismo `name`. */
export const Radio = forwardRef<HTMLInputElement, ChoiceProps>(function Radio(
  { label, className, wrapperClassName, ...props },
  ref,
) {
  return (
    <label className={cn(wrapper, wrapperClassName)}>
      <input ref={ref} type="radio" className={cn(control, className)} {...props} />
      <span>{label}</span>
    </label>
  );
});

export type OptionGroupProps = {
  legend: ReactNode;
  /** "eyebrow": leyenda rosa en mayúsculas (filtros). "label": leyenda de formulario. */
  legendStyle?: "label" | "eyebrow";
  children: ReactNode;
  className?: string;
};

/** <fieldset> + <legend> accesibles para grupos de radios o checkboxes. */
export function OptionGroup({ legend, legendStyle = "label", children, className }: OptionGroupProps) {
  return (
    <fieldset className={cn("m-0 flex min-w-0 flex-col gap-3 border-0 p-0", className)}>
      {legendStyle === "eyebrow" ? (
        <Eyebrow as="legend" variant="label" className="mb-2 p-0">
          {legend}
        </Eyebrow>
      ) : (
        <legend className="mb-2 p-0 text-[15px] font-semibold">{legend}</legend>
      )}
      {children}
    </fieldset>
  );
}
