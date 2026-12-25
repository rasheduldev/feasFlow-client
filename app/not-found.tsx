import Link from "next/link";
import { ArrowLeft, SearchX } from "lucide-react";

import { Container } from "@/components/ui/container";

export default function NotFoundPage() {
  return (
    <main className="bg-[#f7f9f7]">
      <Container className="flex min-h-[70vh] flex-col items-center justify-center py-16 text-center">
        <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[#edf6f1] text-[#12392e]">
          <SearchX className="h-8 w-8" aria-hidden="true" />
        </div>
        <p className="mt-5 text-xs font-semibold tracking-[0.2em] text-[#5f7a6f] uppercase">
          404 &middot; Page Not Found
        </p>
        <h1 className="mt-2 font-serif text-3xl font-semibold tracking-tight text-text-primary sm:text-5xl">
          We couldn&apos;t find that page
        </h1>
        <p className="mt-3 max-w-md text-sm leading-6 text-text-secondary sm:text-base">
          The page you are looking for may have been moved, removed, or the link may be incorrect.
        </p>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <Link
            href="/"
            className="inline-flex min-h-[46px] items-center gap-2 rounded-xl bg-[#a8f070] px-6 py-3 text-sm font-bold text-[#12392e] shadow-sm transition-colors hover:bg-[#96de5d]"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Return to Homepage
          </Link>
          <Link
            href="/packages"
            className="inline-flex min-h-[46px] items-center rounded-xl border border-border-subtle bg-white px-6 py-3 text-sm font-semibold text-text-primary transition-colors hover:bg-[#f4f8f6]"
          >
            Explore Catering Packages
          </Link>
        </div>
      </Container>
    </main>
  );
}
