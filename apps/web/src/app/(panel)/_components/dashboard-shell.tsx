import type { ReactNode } from "react";
import { DashboardLayout, SiteLayout } from "@/components";
import { DashboardHeader } from "./dashboard-header";
import { DashboardSidebar } from "./dashboard-sidebar";

export function DashboardShell({ children }: { children: ReactNode }) {
  return (
    <SiteLayout header={<DashboardHeader />}>
      <DashboardLayout sidebar={<DashboardSidebar />}>
        {children}
      </DashboardLayout>
    </SiteLayout>
  );
}
