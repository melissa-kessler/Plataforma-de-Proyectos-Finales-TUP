"use client";

import { useId, useState, type KeyboardEvent } from "react";
import { Chip } from "@/components/ui/Chip";
import { Input } from "./Input";

export type TagInputProps = {
  value: string[];
  onChange: (next: string[]) => void;
  /** Sugerencias (catálogo de tecnologías). */
  suggestions?: string[];
  placeholder?: string;
  id?: string;
  disabled?: boolean;
};

/** Entrada de etiquetas: se agregan con Enter o coma, se quitan con × o Backspace. */
export function TagInput({
  value,
  onChange,
  suggestions = [],
  placeholder = "Escribí y presioná Enter para agregar",
  id,
  disabled,
}: TagInputProps) {
  const [draft, setDraft] = useState("");
  const listId = useId();

  const add = (raw: string) => {
    const tag = raw.trim();
    if (!tag) return;
    if (!value.some((v) => v.toLowerCase() === tag.toLowerCase())) onChange([...value, tag]);
    setDraft("");
  };

  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" || e.key === ",") {
      e.preventDefault();
      add(draft);
    } else if (e.key === "Backspace" && draft === "" && value.length > 0) {
      onChange(value.slice(0, -1));
    }
  };

  return (
    <div>
      <Input
        id={id}
        value={draft}
        disabled={disabled}
        placeholder={placeholder}
        list={suggestions.length ? listId : undefined}
        onChange={(e) => setDraft(e.target.value)}
        onKeyDown={onKeyDown}
        onBlur={() => add(draft)}
      />
      {suggestions.length > 0 && (
        <datalist id={listId}>
          {suggestions.map((s) => (
            <option key={s} value={s} />
          ))}
        </datalist>
      )}
      {value.length > 0 && (
        <ul className="mt-3 flex flex-wrap gap-2">
          {value.map((tag) => (
            <li key={tag}>
              <Chip size="md" onRemove={() => onChange(value.filter((v) => v !== tag))}>
                {tag}
              </Chip>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
