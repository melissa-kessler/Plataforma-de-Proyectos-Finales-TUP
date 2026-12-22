import { ROUTES } from "@/constants";
import { Button } from "@/components/ui/Button";
import { Container } from "@/components/layout/Container";

export function StudentsCta() {
  return (
    <section className="bg-brand-wash py-14">
      <Container>
        <div className="flex flex-wrap items-center justify-between gap-x-12 gap-y-7 rounded-panel bg-hero p-11 text-white">
          <div className="min-w-0 flex-[1_1_460px]">
            <h2 className="text-[28px] font-bold tracking-[-0.4px]">¿Sos estudiante? Hacé público tu perfil</h2>
            <p className="mt-3 max-w-[640px] text-lg leading-[1.55] text-white/90">
              Ingresá a la plataforma, completá tu perfil y activá la visibilidad pública para que docentes y empresas
              puedan conocerte y ver tus proyectos.
            </p>
          </div>
          <Button href={ROUTES.login} variant="white" size="lg">
            Ingresar o registrarme
          </Button>
        </div>
      </Container>
    </section>
  );
}