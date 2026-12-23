"use client";

import { useState, useTransition, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import {
    Alert,
    Button,
    Checkbox,
    FormSection,
    OptionGroup,
    SelectField,
    TextareaField,
    TextField,
} from "@/components";
import { ROUTES } from "@/constants";
import { saveProjectAction } from "@/actions/student-projects";
import type { ApiProjectStatus, CatalogOption, ProjectFormValues } from "@/lib/student-projects/types";

type Props = {
    categories: CatalogOption[];
    technologies: CatalogOption[];
    /** Para editar (parte C): el proyecto y sus datos actuales. */
    projectId?: number;
    initial?: ProjectFormValues;
    /** Estado actual al editar: cambia los botones y los avisos. */
    status?: ApiProjectStatus;
};

const currentYear = new Date().getFullYear();

/** Formulario de carga / edición del proyecto del alumno. */
export function ProjectForm({ categories, technologies, projectId, initial, status }: Props) {
    const isApproved = status === "approved";
    const router = useRouter();
    const [isPending, startTransition] = useTransition();
    const [error, setError] = useState<string | null>(null);
    // Si el borrador se crea pero falla el envío, seguimos editando ese mismo id
    const [savedId, setSavedId] = useState<number | null>(projectId ?? null);

    const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        const submitter = (e.nativeEvent as SubmitEvent).submitter as HTMLButtonElement | null;
        const sendToReview = submitter?.value === "submit";
        const data = new FormData(e.currentTarget);

        if (sendToReview && data.get("acceptAuthorship") !== "on") {
            setError("Para enviarlo a revisión tenés que aceptar la declaración de autoría.");
            return;
        }

        const text = (name: string) => String(data.get(name) ?? "").trim();
        const categoryId = text("categoryId");
        const values: ProjectFormValues = {
            title: text("title"),
            description: text("description"),
            year: Number(text("year")),
            categoryId: categoryId ? Number(categoryId) : undefined,
            technologyIds: data.getAll("technologyIds").map(Number),
            repositoryUrl: text("repositoryUrl") || undefined,
            demoUrl: text("demoUrl") || undefined,
        };

        setError(null);
        startTransition(async () => {
            const result = await saveProjectAction(savedId, values, sendToReview);
            if (result.id) setSavedId(result.id);
            if (result.error) {
                setError(result.error);
                return;
            }
            router.push(ROUTES.myProject(String(result.id)));
        });
    };

    return (
        <form onSubmit={handleSubmit} className="flex flex-col gap-6">
            {isApproved && (
                <Alert tone="warning" title="Tu proyecto ya está aprobado y publicado.">
                    Si guardás cambios, vuelve a revisión y sale del catálogo hasta que el docente lo apruebe de nuevo.
                </Alert>
            )}

            {error && (
                <Alert tone="error" role="alert" title="No se pudo guardar">
                    {error}
                </Alert>
            )}

            <FormSection n={1} title="Datos del proyecto">
                <TextField label="Título" name="title" required maxLength={150} defaultValue={initial?.title} />
                <TextareaField
                    label="Descripción"
                    name="description"
                    required
                    rows={5}
                    defaultValue={initial?.description}
                />
                <TextField
                    label="Año"
                    name="year"
                    type="number"
                    required
                    min={2000}
                    max={2100}
                    defaultValue={initial?.year ?? currentYear}
                />
                <SelectField
                    label="Categoría"
                    name="categoryId"
                    defaultValue={initial?.categoryId ? String(initial.categoryId) : ""}
                    options={[
                        { value: "", label: "Sin categoría" },
                        ...categories.map((c) => ({ value: String(c.id), label: c.name })),
                    ]}
                />
            </FormSection>

            <FormSection n={2} title="Tecnologías">
                {technologies.length === 0 ? (
                    <p className="text-ink-muted">Todavía no hay tecnologías cargadas.</p>
                ) : (
                    <OptionGroup legend="Elegí las que usaste">
                        {technologies.map((t) => (
                            <Checkbox
                                key={t.id}
                                name="technologyIds"
                                value={String(t.id)}
                                label={t.name}
                                defaultChecked={initial?.technologyIds.includes(t.id)}
                            />
                        ))}
                    </OptionGroup>
                )}
            </FormSection>

            <FormSection n={3} title="Enlaces">
                <TextField
                    label="Repositorio en GitHub"
                    name="repositoryUrl"
                    type="url"
                    placeholder="https://github.com/usuario/proyecto"
                    defaultValue={initial?.repositoryUrl}
                />
                <TextField
                    label="Demo"
                    name="demoUrl"
                    type="url"
                    placeholder="https://mi-proyecto.vercel.app"
                    defaultValue={initial?.demoUrl}
                />
            </FormSection>

            {!isApproved && (
                <FormSection n={4} title="Autorización">
                    <Checkbox
                        name="acceptAuthorship"
                        label="Declaro que este proyecto es de mi autoría y autorizo su publicación en la plataforma si es aprobado."
                    />
                    <p className="text-sm text-ink-muted">
                        Solo hace falta para enviarlo a revisión. Podés guardar los cambios sin tildarla.
                    </p>
                </FormSection>
            )}

            <div className="flex flex-wrap justify-end gap-3">
                {isApproved ? (
                    // Aprobado: guardar ya lo manda a revisión (lo hace la API), no hay "enviar"
                    <Button type="submit" name="intent" value="draft" disabled={isPending}>
                        {isPending ? "Guardando…" : "Guardar y volver a revisión"}
                    </Button>
                ) : (
                    <>
                        <Button type="submit" name="intent" value="draft" variant="outline" disabled={isPending}>
                            {projectId ? "Guardar cambios" : "Guardar borrador"}
                        </Button>
                        <Button type="submit" name="intent" value="submit" disabled={isPending}>
                            {isPending ? "Guardando…" : status === "observed" ? "Reenviar a revisión" : "Enviar a revisión"}
                        </Button>
                    </>
                )}
            </div>
        </form>
    );
}
