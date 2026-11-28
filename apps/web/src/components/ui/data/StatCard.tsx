import { Card } from "@/components/ui/Card";

/** Contador destacado (dashboards Docente y Administrador, RF-011). */
export function StatCard({ value, label }: { value: number | string; label: string }) {
  return (
    <Card className="px-6 py-[22px]">
      <div className="text-4xl font-bold tracking-[-1px] text-brand">{value}</div>
      <div className="mt-0.5 text-[15px] text-ink-muted">{label}</div>
    </Card>
  );
}

/** Fila de 4 contadores responsive. */
export function StatGrid({ children }: { children: React.ReactNode }) {
  return <div className="grid grid-cols-2 gap-5 lg:grid-cols-4">{children}</div>;
}
