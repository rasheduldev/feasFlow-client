import Image from "next/image";
import Link from "next/link";

import { Container } from "@/components/ui/container";

const HERO_IMAGE =
  "https://images.unsplash.com/photo-1555244162-803834f70033?auto=format&fit=crop&w=1600&q=80";

const HIGHLIGHTS = [
  { value: "500+", label: "Events served" },
  { value: "120+", label: "Trusted partners" },
  { value: "4.9/5", label: "Average rating" },
];

const FEATURES = [
  {
    title: "Curated catering packages",
    text: "Compare menus, pricing, and guest minimums in one place.",
  },
  {
    title: "Transparent event planning",
    text: "Know exactly what’s included before you book your event.",
  },
  {
    title: "Reliable from request to service",
    text: "Track your booking and pay securely after service completion.",
  },
];

function ArrowRightIcon() {
  return (
    <svg
      viewBox="0 0 20 20"
      className="h-4 w-4"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      aria-hidden="true"
    >
      <path d="M4 10h11" strokeLinecap="round" />
      <path d="m11 5 4 5-4 5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function CheckIcon() {
  return (
    <svg
      viewBox="0 0 20 20"
      className="h-4.5 w-4.5"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      aria-hidden="true"
    >
      <path d="m4.5 10.5 3.2 3.2 7.8-7.4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function Hero() {
  return (
    <section className="relative overflow-hidden bg-surface-ink text-white">
      <div className="absolute inset-0">
        <Image
          src={HERO_IMAGE}
          alt="Elegantly arranged catering dishes prepared for a celebration"
          fill
          priority
          sizes="100vw"
          className="object-cover object-center"
        />
        <div className="absolute inset-0 bg-[linear-gradient(100deg,rgba(10,35,28,0.88)_0%,rgba(11,53,41,0.78)_38%,rgba(16,35,28,0.48)_100%)]" />
        <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(10,35,28,0.18)_0%,rgba(10,35,28,0.05)_35%,rgba(10,35,28,0.45)_100%)]" />
      </div>

      <Container className="relative">
        <div className="grid min-h-[calc(100svh-72px)] items-center py-16 sm:py-20 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] lg:gap-10 lg:py-24">
          <div className="max-w-2xl">
            <p className="inline-flex items-center gap-3 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-[11px] font-semibold tracking-[0.22em] text-[#e6efe9] uppercase backdrop-blur-sm">
              <span className="h-1.5 w-1.5 rounded-full bg-brand-secondary" aria-hidden="true" />
              Crafted for memorable gatherings
            </p>

            <h1 className="mt-6 font-serif text-4xl leading-[1.08] font-semibold tracking-tight text-balance sm:text-5xl lg:text-6xl">
              Exceptional catering for
              <span className="text-[#dcefe6]"> every celebration.</span>
            </h1>

            <p className="mt-6 max-w-xl text-base leading-7 text-[#dbe7e1] sm:text-lg">
              From intimate family gatherings to grand weddings, FeastFlow connects you with trusted
              catering partners. Explore curated packages, plan with confidence, and make every
              moment delicious.
            </p>

            <div className="mt-10 flex flex-col gap-4 sm:flex-row sm:items-center">
              <Link
                href="/packages"
                className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-[10px] bg-brand-primary px-7 py-3.5 text-sm font-semibold text-white shadow-[0_10px_24px_rgba(0,0,0,0.18)] transition-all duration-200 hover:-translate-y-0.5 hover:bg-brand-primary-hover"
              >
                Explore Catering Services
                <ArrowRightIcon />
              </Link>
              <Link
                href="/register"
                className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-[10px] border border-white/35 bg-white/5 px-7 py-3.5 text-sm font-semibold text-white backdrop-blur-sm transition-all duration-200 hover:-translate-y-0.5 hover:bg-white/12"
              >
                Become a Catering Partner
              </Link>
            </div>

            <div className="mt-12 flex flex-wrap items-center gap-x-8 gap-y-5 border-t border-white/15 pt-8">
              {HIGHLIGHTS.map((item) => (
                <div key={item.label} className="min-w-[96px]">
                  <p className="font-serif text-2xl font-semibold text-white sm:text-3xl">
                    {item.value}
                  </p>
                  <p className="mt-1 text-sm text-[#cfe0d8]">{item.label}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-12 hidden lg:flex lg:justify-end">
            <div className="w-full max-w-md rounded-3xl border border-white/15 bg-white/10 p-6 shadow-[0_20px_50px_rgba(0,0,0,0.18)] backdrop-blur-md">
              <p className="text-xs font-semibold tracking-[0.2em] text-[#d6e6de] uppercase">
                Why hosts choose FeastFlow
              </p>
              <ul className="mt-6 space-y-5">
                {FEATURES.map((feature) => (
                  <li key={feature.title} className="flex gap-4">
                    <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brand-secondary/20 text-brand-secondary">
                      <CheckIcon />
                    </span>
                    <div>
                      <p className="text-sm font-semibold text-white">{feature.title}</p>
                      <p className="mt-1 text-sm leading-6 text-[#d7e5de]">{feature.text}</p>
                    </div>
                  </li>
                ))}
              </ul>

              <div className="mt-6 rounded-2xl bg-white/10 px-4 py-4 ring-1 ring-white/10">
                <p className="text-sm text-[#e3ece8]">
                  <span className="font-semibold text-white">Planning a wedding or corporate event?</span>{" "}
                  Find the right package in minutes.
                </p>
              </div>
            </div>
          </div>
        </div>
      </Container>

      <div className="pointer-events-none absolute bottom-0 left-0 right-0 h-24 bg-[linear-gradient(180deg,transparent_0%,rgba(246,248,246,0.14)_100%)]" />
    </section>
  );
}
