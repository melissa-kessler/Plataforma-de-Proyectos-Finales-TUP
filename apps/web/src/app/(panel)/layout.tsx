import type { ReactNode } from "react";
import { DashboardShell } from "./_components/dashboard-shell";

export default function PanelLayout({ children }: { children: ReactNode }) {
  return <DashboardShell>{children}</DashboardShell>;
}
