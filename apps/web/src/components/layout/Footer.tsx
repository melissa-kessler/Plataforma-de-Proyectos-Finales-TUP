import { AppLink } from "@/components/ui/AppLink";
import { Container } from "./Container";

export type FooterColumn = { title: string; links: Array<{ label: string; href: string }> };

export type FooterProps = {
  brand?: string;
  description: string;
  columns?: FooterColumn[];
  legal: string;
};

export function Footer({ brand = "UTN.BA", description, columns = [], legal }: FooterProps) {
  return (
    <footer className="bg-footer text-footer-ink">
      <Container className="pt-14 pb-10">
        <div className="flex flex-wrap justify-between gap-10">
          <div className="max-w-[420px]">
            <div className="text-[26px] font-bold text-white">{brand}</div>
            <p className="mt-3 text-[15px] leading-relaxed">{description}</p>
          </div>
          <div className="flex flex-wrap gap-14 text-[15px]">
            {columns.map((col) => (
              <div key={col.title} className="flex flex-col gap-2.5">
                <b className="text-white">{col.title}</b>
                {col.links.map((l) => (
                  <AppLink key={l.label} href={l.href} className="hover:underline">
                    {l.label}
                  </AppLink>
                ))}
              </div>
            ))}
          </div>
        </div>
        <div className="mt-10 border-t border-white/15 pt-5 text-sm">{legal}</div>
      </Container>
    </footer>
  );
}
