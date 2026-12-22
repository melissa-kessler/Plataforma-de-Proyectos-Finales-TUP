"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { Button, Card, Container, Eyebrow } from "@/components";
import { ROUTES } from "@/constants";

export type ServerErrorStateProps = {
  eyebrow?: string;
  title?: string;
  description?: string;
  onRetry?: () => void;
  compact?: boolean;
};

export function ServerErrorState({
  eyebrow = "Servicio no disponible",
  title = "No pudimos cargar esta página",
  description = "No pudimos conectarnos con el servidor en este momento. Intentá nuevamente en unos instantes.",
  onRetry,
  compact = false,
}: ServerErrorStateProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const handleRetry = () => {
    if (isPending) return;
    startTransition(() => {
      if (onRetry) {
        onRetry();
      } else {
        router.refresh();
      }
    });
  };

  return (
    <Container className={compact ? "py-8" : "py-16 md:py-24"}>
      <Card
        padding="lg"
        role="alert"
        className="mx-auto max-w-lg text-center"
      >
        <Eyebrow>{eyebrow}</Eyebrow>
        <h1 className="mt-2 text-2xl font-bold tracking-[-0.4px] text-ink sm:text-3xl">
          {title}
        </h1>
        <p className="mt-3 text-base leading-relaxed text-ink-muted">
          {description}
        </p>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <Button type="button" onClick={handleRetry} disabled={isPending}>
            {isPending ? "Reintentando…" : "Reintentar"}
          </Button>
          <Button href={ROUTES.home} variant="outline">
            Volver al inicio
          </Button>
        </div>
      </Card>
    </Container>
  );
}
