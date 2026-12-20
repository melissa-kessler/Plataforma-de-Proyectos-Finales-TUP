import { Button } from "@/components";
import { ROUTES } from "@/constants";

export default function StudentProfileNotFound() {
    return (
        <div className="mx-auto max-w-wrap px-4 py-16 md:py-24">
            <section className="mx-auto max-w-lg rounded-card border border-line bg-white p-8 text-center">
                <p className="text-xs font-bold uppercase tracking-wider text-brand">
                    Perfil no disponible
                </p>
                <h1 className="mt-2 text-2xl font-bold tracking-[-0.4px] text-ink">
                    No encontramos este estudiante
                </h1>
                <p className="mt-3 text-sm leading-relaxed text-ink-muted">
                    El perfil no existe o el estudiante eligió mantenerlo en
                    privado.
                </p>
                <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                    <Button href={ROUTES.students}>Ver estudiantes</Button>
                    <Button href={ROUTES.home} variant="outline">
                        Volver al inicio
                    </Button>
                </div>
            </section>
        </div>
    );
}
