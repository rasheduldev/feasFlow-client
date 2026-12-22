import type { ReactNode } from "react";

import { requireDashboardRole } from "@/lib/dashboard-auth";

export default async function CustomerDashboardLayout({ children }: { children: ReactNode }) {
  await requireDashboardRole("customer");
  return children;
}
