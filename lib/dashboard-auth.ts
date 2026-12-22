import { headers } from "next/headers";
import { redirect } from "next/navigation";

import { auth } from "@/lib/auth";
import { getDashboardBase, type DashboardRole } from "@/lib/dashboard-nav";

const ROLES: DashboardRole[] = ["customer", "manager", "admin"];

export async function requireDashboardRole(expectedRole: DashboardRole) {
  const session = await auth.api.getSession({ headers: await headers() });

  if (!session?.user) {
    redirect(`/login?callbackUrl=${encodeURIComponent(`/dashboard/${expectedRole}`)}`);
  }

  const rawRole = (session.user as { role?: string }).role;
  const role: DashboardRole = ROLES.includes(rawRole as DashboardRole)
    ? (rawRole as DashboardRole)
    : "customer";

  if (role !== expectedRole) {
    redirect(getDashboardBase(role));
  }

  return role;
}
