"use client";

import { useId, useState } from "react";
import { FieldError } from "@/components/ui/forms/Field";
import { Textarea } from "@/components/ui/forms/Input";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";

export type ReviewDecision = "approved" | "observed" | "rejected";

export type ReviewDecisionPanelProps = {
  onDecision: (result: { decision: ReviewDecision; comments: string }) => void;
  disabled?: boolean;
  defaultComments?: string;
};

/**
 * Comentarios + botones de dictamen (RF-008).
 * Regla de negocio incluida: observar o rechazar EXIGE comentarios; aprobar no.
 */
export function ReviewDecisionPanel({ onDecision, disabled, defaultComments = "" }: ReviewDecisionPanelProps) {
  const id = useId();
  const [comments, setComments] = useState(defaultComments);
  const [error, setError] = useState(false);

  const decide = (decision: ReviewDecision) => {
    if (decision !== "approved" && comments.trim() === "") {
      setError(true);
      return;
    }
    setError(false);
    onDecision({ decision, comments: comments.trim() });
  };

  return (
    <>
      <Card padding="md">
        <label htmlFor={id} className="mb-1.5 block text-[22px] font-bold">
          Comentarios
        </label>
        <p className="mb-3.5 text-sm leading-normal text-ink-muted">
          Opcionales al aprobar. Obligatorios para observar o rechazar: el alumno los recibe en su panel y por correo.
        </p>
        <Textarea
          id={id}
          rows={5}
          value={comments}
          placeholder="Escribí tus comentarios"
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? `${id}-err` : undefined}
          onChange={(e) => {
            setComments(e.target.value);
            if (error) setError(false);
          }}
        />
        {error && (
          <FieldError id={`${id}-err`}>Escribí los motivos o las correcciones sugeridas para observar o rechazar.</FieldError>
        )}
      </Card>
      <Card padding="md" className="flex flex-col gap-3">
        <h2 className="mb-1.5 text-[22px] font-bold">Dictamen</h2>
        <Button fullWidth disabled={disabled} onClick={() => decide("approved")}>
          Aprobar
        </Button>
        <Button fullWidth variant="outline" disabled={disabled} onClick={() => decide("observed")}>
          Observar
        </Button>
        <Button fullWidth variant="link" className="min-h-12 justify-center" disabled={disabled} onClick={() => decide("rejected")}>
          Rechazar
        </Button>
      </Card>
    </>
  );
}
