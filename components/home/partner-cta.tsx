import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { Container } from "@/components/ui/container";

export function PartnerCta() {
  return (
    <section aria-labelledby="partner-cta-heading" className="bg-white py-14 sm:py-16 lg:py-20">
      <Container>
        <div className="overflow-hidden rounded-3xl bg-[#12392e] px-6 py-12 text-center text-white shadow-[0_20px_48px_rgba(17,57,46,0.18)] sm:px-12 sm:py-16">
          <p className="text-xs font-semibold tracking-[0.2em] text-[#a8f070] uppercase">
            Partner with FeastFlow
          </p>
          <h2
            id="partner-cta-heading"
            className="mt-3 font-serif text-3xl font-semibold tracking-tight text-white sm:text-4xl"
          >
            Run a Catering Business?
          </h2>
          <p className="mx-auto mt-3 max-w-2xl text-sm leading-6 text-[#d0e2da] sm:text-base">
            Join FeastFlow to showcase your catering packages, manage event schedules cleanly, and
            receive guaranteed online payments upon completion.
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
            <Link
              href="/register"
              className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl bg-[#a8f070] px-7 py-3 text-sm font-bold text-[#12392e] shadow-sm transition-colors hover:bg-[#96de5d]"
            >
              Become a Catering Partner
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link
              href="/packages"
              className="inline-flex min-h-[48px] items-center justify-center rounded-xl border border-white/25 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-white/10"
            >
              Explore Packages
            </Link>
          </div>
        </div>
      </Container>
    </section>
  );
}
