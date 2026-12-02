import type { ReviewQueueItem } from "./types";

type MockItem = Omit<ReviewQueueItem, "daysWaiting">;

export const MOCK_REVIEW_QUEUE: MockItem[] = [
    { id: "p-001", title: "Sistema de gestión de turnos", students: ["Ana Pérez", "Juan Gómez"], career: "TSSI", year: 2026, submittedAt: "2026-11-24T14:00:00.000Z", status: "en_revision" },
    { id: "p-002", title: "Plataforma de control de stock", students: ["Lucía Fernández"], career: "TSSI", year: 2026, submittedAt: "2026-11-27T10:30:00.000Z", status: "en_revision" },
    { id: "p-003", title: "Reservas para canchas deportivas", students: ["Martín Sosa", "Carla Ruiz", "Diego López"], career: "TUP", year: 2026, submittedAt: "2026-11-10T09:00:00.000Z", status: "en_revision" },
    { id: "p-004", title: "Tablero de monitoreo energético", students: ["Sofía Díaz"], career: "TUP", year: 2025, submittedAt: "2026-11-10T18:00:00.000Z", status: "observado" },
    { id: "p-005", title: "Gestor de biblioteca escolar", students: ["Tomás Romero"], career: "TSSI", year: 2025, submittedAt: "2026-11-02T12:00:00.000Z", status: "aprobado" },
    { id: "p-006", title: "Portal de voluntariado", students: ["Valentina Castro", "Nicolás Herrera"], career: "TSSI", year: 2025, submittedAt: "2026-10-28T16:00:00.000Z", status: "aprobado" },
    { id: "p-007", title: "Asistente para consultas académicas", students: ["Federico Molina"], career: "TUP", year: 2025, submittedAt: "2026-10-20T11:00:00.000Z", status: "rechazado" },
];