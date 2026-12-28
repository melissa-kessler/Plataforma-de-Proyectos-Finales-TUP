import { cn } from "@/lib/cn";
import { AppLink } from "@/components/ui/AppLink";
import { Container } from "./Container";

export type TopBarProps = {
  text: string;
  links?: Array<{ label: string; href: string }>;
  /** "brand": rosa (sitio público y alumno). "dark": bordó oscuro (administración). */
  tone?: "brand" | "dark";
};

/** Franja institucional superior. */
export function TopBar({ text, links = [], tone = "brand" }: TopBarProps) {
  return (
    <div className={cn("text-[13px] text-white", tone === "brand" ? "bg-brand" : "bg-footer")}>
      <Container className="flex min-h-[41px] flex-wrap items-center justify-between gap-x-6 gap-y-1.5 px-4 py-2 sm:px-6">
        <span>{text}</span>
        {links.length > 0 && (
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 sm:gap-x-7">
            {links.map((l) => (
              <AppLink key={l.label} href={l.href} className="hover:underline">
                {l.label}
              </AppLink>
            ))}
          </div>
        )}
      </Container>
    </div>
  );
}
