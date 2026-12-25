import { CalendarCheck, CheckCircle2, CreditCard, Search } from "lucide-react";

import { Container } from "@/components/ui/container";

const STEPS = [
  {
    number: "01",
    title: "Explore Packages",
    description:
      "Browse verified caterers, fixed per-person pricing, and complete included menus.",
    icon: Search,
  },
  {
    number: "02",
    title: "Submit Requirements",
    description:
      "Choose your event date, guest count, venue location, and special instructions.",
    icon: CalendarCheck,
  },
  {
    number: "03",
    title: "Confirm Booking",
    description:
      "The catering manager reviews and accepts your request—no advance payment needed.",
    icon: CheckCircle2,
  },
  {
    number: "04",
    title: "Pay After Completion",
    description:
      "Enjoy your event. Pay the full booking amount securely via Stripe once completed.",
    icon: CreditCard,
  },
] as const;

export function HowItWorks() {
  return (
    <section
      aria-labelledby="how-it-works-heading"
      className="border-b border-border-subtle bg-[#f7f9f7] py-14 sm:py-16 lg:py-20"
    >
      <Container>
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-semibold tracking-[0.2em] text-[#5f7a6f] uppercase">
            Simple workflow
          </p>
          <h2
            id="how-it-works-heading"
            className="mt-2 font-serif text-3xl font-semibold tracking-tight text-text-primary sm:text-4xl"
          >
            How FeastFlow Works
          </h2>
        </div>

        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map((step) => {
            const Icon = step.icon;
            return (
              <article
                key={step.number}
                className="flex flex-col rounded-2xl border border-border-subtle bg-white p-6 shadow-sm transition-transform duration-200 hover:-translate-y-0.5 hover:border-[#cfe0d7]"
              >
                <div className="flex items-start justify-between gap-3">
                  <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#12392e] text-[#a8f070]">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <span className="font-serif text-2xl font-semibold text-[#d4dfd9]">
                    {step.number}
                  </span>
                </div>

                <h3 className="mt-5 font-serif text-lg font-semibold text-text-primary">
                  {step.title}
                </h3>
                <p className="mt-2 text-sm leading-6 text-text-secondary">{step.description}</p>
              </article>
            );
          })}
        </div>
      </Container>
    </section>
  );
}
