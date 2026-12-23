"use client";

import { useMemo, useState } from "react";
import {
    AppLink,
    Button,
    DataTable,
    EmptyState,
    FilterChips,
    SearchInput,
    Select,
    StatCard,
    StatGrid,
    StatusPill,
    type DataTableColumn,
} from "@/components";
import { PROJECT_STATUS, PROJECT_STATUSES, ROUTES, type ProjectStatus } from "@/constants";
import type { ReviewQueueItem } from "@/lib/reviews/types";

type StatusFilter = "todos" | ProjectStatus;

function formatWaiting(days: number): string {
    if (days === 0) return "Hoy";
    if (days === 1) return "Hace 1 día";
    return `Hace ${days} días`;
}

const columns: DataTableColumn<ReviewQueueItem>[] = [
    {
        key: "project",
        header: "Proyecto",
        width: "minmax(0,2fr)",
        cell: (p) => (
            <AppLink href={ROUTES.review(p.id)} className="font-semibold text-brand hover:underline">
                {p.title}
            </AppLink>
        ),
    },
    {
        key: "students",
        header: "Estudiantes",
        width: "minmax(0,1.6fr)",
        cell: (p) => <span className="text-ink-muted">{p.students.join(", ")}</span>,
    },
    {
        key: "year",
        header: "Año",
        width: "90px",
        cell: (p) => `${p.career} · ${p.year}`,
    },
    {
        key: "waiting",
        header: "Enviado",
        width: "130px",
        cell: (p) => (
            <span className={p.status === "en_revision" && p.daysWaiting > 15 ? "font-semibold text-rejected-fg" : undefined}>
                {formatWaiting(p.daysWaiting)}
            </span>
        ),
    },
    {
        key: "status",
        header: "Estado",
        width: "140px",
        cell: (p) => <StatusPill status={p.status} />,
    },
];

/** Bandeja del docente:*/
export function ReviewInbox({ items }: { items: ReviewQueueItem[] }) {
    const [status, setStatus] = useState<StatusFilter>("en_revision");
    const [student, setStudent] = useState("");
    const [year, setYear] = useState("todos");

    const counts = useMemo(() => {
        const c = { en_revision: 0, observado: 0, aprobado: 0, rechazado: 0 } as Record<ProjectStatus, number>;
        for (const item of items) c[item.status]++;
        return c;
    }, [items]);

    const years = useMemo(
        () => [...new Set(items.map((i) => i.year))].sort((a, b) => b - a),
        [items],
    );

    const filtered = useMemo(() => {
        const q = student.trim().toLowerCase();
        return items.filter(
            (i) =>
                (status === "todos" || i.status === status) &&
                (year === "todos" || String(i.year) === year) &&
                (q === "" || i.students.some((s) => s.toLowerCase().includes(q))),
        );
    }, [items, status, student, year]);

    const clearFilters = () => {
        setStatus("todos");
        setStudent("");
        setYear("todos");
    };

    const statusOptions = [
        { value: "todos" as StatusFilter, label: "Todos", count: items.length },
        ...PROJECT_STATUSES.filter((s) => s !== "borrador").map((s) => ({ value: s as StatusFilter, label: PROJECT_STATUS[s].label, count: counts[s] })),
    ];

    return (
        <div className="flex flex-col gap-6">
            <StatGrid>
                <StatCard value={counts.en_revision} label="En revisión" />
                <StatCard value={counts.observado} label="Observados" />
                <StatCard value={counts.aprobado} label="Aprobados" />
                <StatCard value={counts.rechazado} label="Rechazados" />
            </StatGrid>

            <FilterChips label="Filtrar por estado" options={statusOptions} value={status} onChange={setStatus} />

            <div className="grid gap-4 sm:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
                <SearchInput
                    aria-label="Buscar por estudiante"
                    placeholder="Buscar por estudiante"
                    value={student}
                    onChange={(e) => setStudent(e.target.value)}
                />
                <Select aria-label="Filtrar por año" value={year} onChange={(e) => setYear(e.target.value)}>
                    <option value="todos">Todos los años</option>
                    {years.map((y) => (
                        <option key={y} value={String(y)}>
                            {y}
                        </option>
                    ))}
                </Select>
            </div>

            {items.length === 0 ? (
                <EmptyState title="No hay proyectos para revisar">
                    Cuando un alumno envíe su proyecto a revisión, va a aparecer acá.
                </EmptyState>
            ) : (
                <DataTable
                    label="Proyectos asignados"
                    columns={columns}
                    rows={filtered}
                    getRowKey={(p) => p.id}
                    emptyMessage={
                        <>
                            Ningún proyecto coincide con los filtros.{" "}
                            <Button variant="link" onClick={clearFilters}>
                                Limpiar filtros
                            </Button>
                        </>
                    }
                />
            )}
        </div>
    );
}