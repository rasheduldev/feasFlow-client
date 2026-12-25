"use client";

import { usePathname } from "next/navigation";

import { Navbar, type NavUser } from "@/components/layout/navbar";

export function SiteNavbar({ initialUser }: { initialUser?: NavUser | null }) {
  const pathname = usePathname();

  // Dashboard pages have their own sidebar/header; keep the public navbar off them.
  if (pathname.startsWith("/dashboard")) return null;

  return <Navbar initialUser={initialUser} />;
}
