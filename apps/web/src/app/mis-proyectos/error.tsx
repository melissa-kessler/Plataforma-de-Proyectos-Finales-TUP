"use client";

import { Alert, Button } from "@/components";

/** Se muestra si falla la carga de los proyectos (por ejemplo, si la API no responde). */
export default function MisProyectosError({ reset }: { error: Error; reset: () => void }) {
    return (
        <div className="flex flex-col items-start gap-4 p-8">
            <Alert tone="error" title="No pudimos cargar tus proyectos.">
                Puede ser un problema momentáneo. Probá de nuevo en unos segundos.
            </Alert>
            <Button variant="outline" onClick={reset}>
                Reintentar
            </Button>
        </div>
    );
}
