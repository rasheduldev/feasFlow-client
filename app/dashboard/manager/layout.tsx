import type { ReactNode } from "react";

import { requireDashboardRole } from "@/lib/dashboard-auth";

export default async function ManagerDashboardLayout({ children }: { children: ReactNode }) {
  await requireDashboardRole("manager");
  return children;
}
