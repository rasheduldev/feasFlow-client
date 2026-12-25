import Link from "next/link";
import { ArrowRight, CheckCircle2, ChefHat, ShieldCheck, UtensilsCrossed } from "lucide-react";

import { Container } from "@/components/ui/container";

const PILLARS = [
  {
    title: "Verified Culinary Partners",
    description:
      "Every catering manager is reviewed and approved by FeastFlow administrators before publishing packages on the platform.",
    icon: ChefHat,
  },
  {
    title: "Complete Menu Transparency",
    description:
      "Customers see every dish, category, minimum guest count, and fixed per-person price in BDT before submitting a booking request.",
    icon: UtensilsCrossed,
  },
  {
    title: "Pay After Service Completion",
    description:
      "Zero advance fees or hidden negotiations. Payment unlocks via Stripe Checkout only after the catering service is delivered and marked Completed.",
    icon: ShieldCheck,
  },
] as const;

export default function AboutPage() {
  return (
    <main className="bg-[#f7f9f7]">
      <section className="border-b border-[#dce8e2] bg-[#11392e] text-white">
        <Container className="py-12 sm:py-16 lg:py-20">
          <p className="inline-flex items-center gap-2 rounded-full border border-[#a8f070]/30 bg-[#a8f070]/10 px-4 py-2 text-[11px] font-semibold tracking-[0.22em] text-[#c7f7a3] uppercase">
            <span className="h-1.5 w-1.5 rounded-full bg-[#a8f070]" aria-hidden="true" />
            About FeastFlow
          </p>
          <h1 className="mt-4 max-w-3xl font-serif text-3xl font-semibold leading-[1.12] tracking-tight sm:text-5xl">
            Bringing clarity and trust to{" "}
            <span className="text-[#a8f070]">every celebration.</span>
          </h1>
          <p className="mt-5 max-w-2xl text-sm leading-7 text-[#d4e4dc] sm:text-base">
            FeastFlow is a centralized catering service management platform connecting event hosts
            across Bangladesh with trusted culinary partners—replacing scattered phone calls with
            fixed transparent pricing and end-to-end event tracking.
          </p>
        </Container>
      </section>

      <Container className="py-12 sm:py-16">
        <div className="grid gap-6 md:grid-cols-3">
          {PILLARS.map((item) => {
            const Icon = item.icon;
            return (
              <article
                key={item.title}
                className="rounded-3xl border border-border-subtle bg-white p-6 shadow-sm"
              >
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#edf6f1] text-[#12392e]">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </span>
                <h2 className="mt-5 font-serif text-xl font-semibold text-text-primary">
                  {item.title}
                </h2>
                <p className="mt-2 text-sm leading-6 text-text-secondary">{item.description}</p>
              </article>
            );
          })}
        </div>

        <section className="mt-10 rounded-3xl border border-border-subtle bg-white p-6 shadow-sm sm:p-10">
          <div className="grid items-center gap-8 lg:grid-cols-2">
            <div>
              <p className="text-xs font-semibold tracking-[0.18em] text-[#5f7a6f] uppercase">
                How we work
              </p>
              <h2 className="mt-2 font-serif text-2xl font-semibold text-text-primary sm:text-3xl">
                Built for hosts, caterers, and peace of mind
              </h2>
              <p className="mt-3 text-sm leading-7 text-text-secondary">
                Whether you are planning a 200-guest wedding reception, an executive corporate
                summit, or an intimate family gathering, FeastFlow keeps every menu item, guest
                count, event milestone, and payment record organized in one place.
              </p>
              <ul className="mt-5 space-y-2.5 text-sm text-text-primary">
                {[
                  "Fixed per-person pricing calculated automatically on the server",
                  "Real-time progress tracking from Confirmed to Completed",
                  "AI-powered FeastFlow Assistant grounded in live package data",
                ].map((point) => (
                  <li key={point} className="flex items-center gap-2.5">
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-[#12392e]" aria-hidden="true" />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-3xl bg-[#12392e] p-6 text-white sm:p-8">
              <h3 className="font-serif text-2xl font-semibold">Ready to plan your next event?</h3>
              <p className="mt-2 text-sm leading-6 text-[#d0e2da]">
                Explore curated catering packages in BDT or join FeastFlow as a verified catering
                partner.
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <Link
                  href="/packages"
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#a8f070] px-5 py-2.5 text-sm font-bold text-[#12392e] hover:bg-[#96de5d]"
                >
                  Explore Catering Services
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                <Link
                  href="/contact"
                  className="inline-flex min-h-[44px] items-center rounded-xl border border-white/25 px-5 py-2.5 text-sm font-semibold text-white hover:bg-white/10"
                >
                  Contact Support
                </Link>
              </div>
            </div>
          </div>
        </section>
      </Container>
    </main>
  );
}
