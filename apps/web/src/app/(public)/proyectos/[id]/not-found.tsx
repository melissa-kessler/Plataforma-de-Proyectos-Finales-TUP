import { ROUTES } from "@/constants";
import { Button } from "@/components/ui/Button";
import { Container } from "@/components/layout/Container";
import { EmptyState } from "@/components/ui/EmptyState";

export default function ProjectNotFound() {
  return (
    <Container className="py-24">
      <EmptyState
        title="Proyecto no encontrado"
        action={<Button href={ROUTES.projects}>Volver al catálogo</Button>}
      >
        El proyecto que buscás no existe o todavía no fue publicado.
      </EmptyState>
    </Container>
  );
}
