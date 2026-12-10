import type { ReactNode } from "react";
import { PublicFooter, SiteLayout } from "@/components";
import { SiteHeader } from "@/app/_components/site-header";

export default function MisProyectosLayout({ children }: { children: ReactNode }) {
    return (
        <SiteLayout header={<SiteHeader />} footer={<PublicFooter />}>
            {children}
        </SiteLayout>
    );
}
