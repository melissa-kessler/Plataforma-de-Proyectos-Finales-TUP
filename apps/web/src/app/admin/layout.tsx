import type { ReactNode } from "react";
import { DashboardLayout, SiteLayout } from "@/components";
import { AdminHeader } from "./_components/admin-header";
import { AdminSidebar } from "./_components/admin-sidebar";

export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <SiteLayout header={<AdminHeader />}>
      <DashboardLayout sidebar={<AdminSidebar />}>{children}</DashboardLayout>
    </SiteLayout>
  );
}
