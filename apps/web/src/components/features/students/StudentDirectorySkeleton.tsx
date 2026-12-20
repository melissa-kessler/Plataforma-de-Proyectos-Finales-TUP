import { Container } from "@/components/layout/Container";

export function StudentDirectorySkeleton() {
  return (
    <Container className="py-8" aria-busy="true" aria-label="Cargando estudiantes">
      <div className="h-11 w-11 animate-pulse rounded-full bg-brand-tint" />
      <div className="mt-4 grid grid-cols-1 gap-3.5 lg:grid-cols-2">
        {[1, 2, 3, 4].map((n) => (
          <div key={n} className="h-[82px] animate-pulse rounded-card bg-brand-tint" />
        ))}
      </div>
    </Container>
  );
}