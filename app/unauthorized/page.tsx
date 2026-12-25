import Link from "next/link";
import { Home, ShieldAlert } from "lucide-react";

import { Container } from "@/components/ui/container";

export default function UnauthorizedPage() {
  return (
    <main className="bg-[#f7f9f7]">
      <Container className="flex min-h-[70vh] flex-col items-center justify-center py-16 text-center">
        <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[#fff8ea] text-[#8a5a10]">
          <ShieldAlert className="h-8 w-8" aria-hidden="true" />
        </div>
        <p className="mt-5 text-xs font-semibold tracking-[0.2em] text-[#8a5a10] uppercase">
          403 &middot; Unauthorized Access
        </p>
        <h1 className="mt-2 font-serif text-3xl font-semibold tracking-tight text-text-primary sm:text-4xl">
          You don&apos;t have permission to view this page
        </h1>
        <p className="mt-3 max-w-md text-sm leading-6 text-text-secondary sm:text-base">
          This area is restricted to authorized accounts. Please sign in with an account that has
          the required role or return to the homepage.
        </p>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <Link
            href="/"
            className="inline-flex min-h-[46px] items-center gap-2 rounded-xl bg-[#a8f070] px-6 py-3 text-sm font-bold text-[#12392e] shadow-sm transition-colors hover:bg-[#96de5d]"
          >
            <Home className="h-4 w-4" aria-hidden="true" />
            Return to Homepage
          </Link>
          <Link
            href="/login"
            className="inline-flex min-h-[46px] items-center rounded-xl border border-border-subtle bg-white px-6 py-3 text-sm font-semibold text-text-primary transition-colors hover:bg-[#f4f8f6]"
          >
            Sign In
          </Link>
        </div>
      </Container>
    </main>
  );
}
