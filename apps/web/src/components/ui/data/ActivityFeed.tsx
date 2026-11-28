import { cn } from "@/lib/cn";
import { Card } from "@/components/ui/Card";

export type ActivityTone = "brand" | "success" | "danger" | "neutral";
export type ActivityItem = { id: string; text: string; time: string; tone?: ActivityTone };

const DOT: Record<ActivityTone, string> = {
  brand: "bg-brand",
  success: "bg-approved-fg",
  danger: "bg-observed-fg",
  neutral: "bg-line-field",
};

/** Lista cronológica de eventos (actividad reciente del dashboard de administración). */
export function ActivityFeed({ items, label }: { items: ActivityItem[]; label: string }) {
  return (
    <Card className="overflow-x-auto">
      <ul aria-label={label} className="m-0 min-w-[600px] list-none p-0">
        {items.map((it) => (
          <li key={it.id} className="flex items-center gap-4 border-t border-line-soft px-6 py-4 first:border-t-0">
            <span aria-hidden="true" className={cn("size-2.5 shrink-0 rounded-full", DOT[it.tone ?? "brand"])} />
            <span className="flex-1 text-[15px]">{it.text}</span>
            <span className="text-sm text-ink-muted">{it.time}</span>
          </li>
        ))}
      </ul>
    </Card>
  );
}
