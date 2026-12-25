import Image from "next/image";
import { Check } from "lucide-react";

import { Container } from "@/components/ui/container";

const BENEFITS = [
  {
    title: "Verified Catering Partners",
    description: "Every culinary business is reviewed and approved by FeastFlow admins.",
  },
  {
    title: "Flexible Catering Packages",
    description:
      "Curated packages with complete menus for weddings, corporate summits, and family gatherings.",
  },
  {
    title: "Transparent Fixed Pricing",
    description: "Total is calculated automatically: Fixed Price × Guest Count.",
  },
  {
    title: "Easy Booking Management",
    description:
      "Track every event stage from Pending and Confirmed to Preparation and Completed.",
  },
  {
    title: "Secure Online Payments",
    description:
      "Pay the full amount securely via Stripe Checkout only after service completion.",
  },
] as const;

const SHOWCASE_IMAGE =
  "https://images.unsplash.com/photo-1519225421980-715cb0215aed?auto=format&fit=crop&w=1200&q=80";

export function WhyChooseUs() {
  return (
    <section
      aria-labelledby="why-choose-heading"
      className="border-b border-border-subtle bg-white py-14 sm:py-16 lg:py-20"
    >
      <Container>
        <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-12">
          <div>
            <p className="text-xs font-semibold tracking-[0.2em] text-[#5f7a6f] uppercase">
              Why choose us
            </p>
            <h2
              id="why-choose-heading"
              className="mt-2 font-serif text-3xl font-semibold tracking-tight text-text-primary sm:text-4xl"
            >
              Built for Stress-Free Event Catering
            </h2>
            <p className="mt-3 text-sm leading-6 text-text-secondary sm:text-base">
              We replace scattered phone calls and unpredictable quotes with a single, transparent
              catering management workflow.
            </p>

            <ul className="mt-7 space-y-3.5">
              {BENEFITS.map((item) => (
                <li
                  key={item.title}
                  className="flex items-start gap-3.5 rounded-2xl border border-border-subtle bg-[#fbfdfb] p-4 shadow-xs"
                >
                  <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#a8f070] text-[#12392e]">
                    <Check className="h-4 w-4 stroke-[2.5]" aria-hidden="true" />
                  </span>
                  <div>
                    <h3 className="text-sm font-semibold text-text-primary">{item.title}</h3>
                    <p className="mt-0.5 text-xs leading-5 text-text-secondary">
                      {item.description}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          </div>

          <div className="relative aspect-[4/3] overflow-hidden rounded-3xl border border-border-subtle bg-[#e8eeeb] shadow-md">
            <Image
              src={SHOWCASE_IMAGE}
              alt="Elegantly set banquet table for a catered event"
              fill
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="object-cover"
            />
          </div>
        </div>
      </Container>
    </section>
  );
}
