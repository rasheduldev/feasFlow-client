"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

import { useSession } from "@/lib/auth-client";

type Role = "customer" | "manager" | "admin";

export default function DashboardIndexPage() {
  const router = useRouter();
  const { data: session, isPending } = useSession();

  useEffect(() => {
    if (isPending) return;
    const role = ((session?.user as { role?: string } | undefined)?.role as Role) || "customer";
    router.replace(`/dashboard/${role}`);
  }, [isPending, session?.user, router]);

  return (
    <div className="rounded-2xl border border-border-subtle bg-white px-6 py-8 text-sm text-text-secondary shadow-sm">
      Opening your dashboard...
    </div>
  );
}
