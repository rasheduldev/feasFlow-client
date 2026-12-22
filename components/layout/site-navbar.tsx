"use client";

import { usePathname } from "next/navigation";

import { Navbar } from "@/components/layout/navbar";

export function SiteNavbar() {
  const pathname = usePathname();

  // Dashboard pages have their own sidebar/header; keep the public navbar off them.
  if (pathname.startsWith("/dashboard")) return null;

  return <Navbar />;
}
