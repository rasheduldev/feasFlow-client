import type { ReactNode } from "react";
import { headers } from "next/headers";
import { redirect } from "next/navigation";

import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { auth } from "@/lib/auth";
import type { DashboardRole } from "@/lib/dashboard-nav";

export const metadata = {
  title: "Dashboard | FeastFlow",
  description: "Manage your FeastFlow account and operations.",
};

const ROLES: DashboardRole[] = ["customer", "manager", "admin"];

export default async function DashboardLayout({ children }: { children: ReactNode }) {
  const session = await auth.api.getSession({ headers: await headers() });

  if (!session?.user) {
    redirect("/login?callbackUrl=%2Fdashboard");
  }

  const rawRole = (session.user as { role?: string }).role;
  const role: DashboardRole = ROLES.includes(rawRole as DashboardRole)
    ? (rawRole as DashboardRole)
    : "customer";

  return <DashboardShell role={role}>{children}</DashboardShell>;
}
