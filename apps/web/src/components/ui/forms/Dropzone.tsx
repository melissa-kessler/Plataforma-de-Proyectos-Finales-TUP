"use client";

import { useRef, useState, type DragEvent } from "react";
import { UploadIcon } from "@/components/ui/icons";
import { LIMITS } from "@/constants";
import { cn } from "@/lib/cn";
import { Button } from "@/components/ui/Button";

export type DropzoneProps = {
  /** Se llama con los archivos válidos. */
  onFiles: (files: File[]) => void;
  /** Se llama con los motivos si algún archivo se descartó (formato, tamaño, cantidad). */
  onReject?: (reasons: string[]) => void;
  accept?: string;
  maxFiles?: number;
  /** Tamaño máximo por archivo, en MB. */
  maxSizeMB?: number;
  multiple?: boolean;
  title?: string;
  description?: string;
  buttonLabel?: string;
};

/** Zona de carga de imágenes por arrastre o selector (RF-005). Valida formato, tamaño y cantidad. */
export function Dropzone({
  onFiles,
  onReject,
  accept = LIMITS.imageTypes.join(","),
  maxFiles = LIMITS.maxImages,
  maxSizeMB = LIMITS.maxImageMB,
  multiple = true,
  title = "Arrastrá imágenes acá",
  description = `PNG o JPG · hasta ${maxFiles} imágenes · la primera es la portada`,
  buttonLabel = "Elegir archivos",
}: DropzoneProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [over, setOver] = useState(false);

  const handle = (list: FileList | null) => {
    if (!list) return;
    const accepted: File[] = [];
    const reasons: string[] = [];
    const types = accept.split(",").map((t) => t.trim());
    Array.from(list).forEach((f) => {
      if (!types.includes(f.type)) reasons.push(`"${f.name}": formato no permitido.`);
      else if (f.size > maxSizeMB * 1024 * 1024) reasons.push(`"${f.name}": supera ${maxSizeMB} MB.`);
      else if (accepted.length >= maxFiles) reasons.push(`"${f.name}": máximo ${maxFiles} archivos.`);
      else accepted.push(f);
    });
    if (accepted.length) onFiles(accepted);
    if (reasons.length) onReject?.(reasons);
    if (inputRef.current) inputRef.current.value = "";
  };

  const onDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setOver(false);
    handle(e.dataTransfer.files);
  };

  return (
    <div
      onDragOver={(e) => {
        e.preventDefault();
        setOver(true);
      }}
      onDragLeave={() => setOver(false)}
      onDrop={onDrop}
      className={cn(
        "flex flex-col items-center gap-2.5 rounded-[14px] border-2 border-dashed border-line-dashed bg-brand-wash px-6 py-11 text-center transition-colors",
        over && "border-brand bg-brand-tint",
      )}
    >
      <UploadIcon className="text-brand" />
      <div className="text-lg font-semibold">{title}</div>
      <div className="text-[15px] text-ink-muted">{description}</div>
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        multiple={multiple}
        className="sr-only"
        tabIndex={-1}
        onChange={(e) => handle(e.target.files)}
      />
      <Button variant="outline" className="mt-2" onClick={() => inputRef.current?.click()}>
        {buttonLabel}
      </Button>
    </div>
  );
}
