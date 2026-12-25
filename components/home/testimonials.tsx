import { Star } from "lucide-react";

import { Container } from "@/components/ui/container";

const TESTIMONIALS = [
  {
    name: "Sadia Afrin",
    role: "Event Host · Dhaka",
    initials: "SA",
    quote:
      "FeastFlow made organizing our 250-guest wedding reception effortless. Having transparent fixed pricing and paying only after the event finished gave us complete peace of mind.",
  },
  {
    name: "Mahmudul Hasan",
    role: "Operations Lead · TechNova BD",
    initials: "MH",
    quote:
      "We book all our quarterly summits through FeastFlow. The FeastFlow Assistant recommended the exact package for our headcount and budget within seconds.",
  },
  {
    name: "Farhana Yasmin",
    role: "Birthday Organizer · Dhanmondi",
    initials: "FY",
    quote:
      "No hidden fees or endless phone negotiations. We tracked every step from Preparation to Completed right inside our dashboard.",
  },
] as const;

export function Testimonials() {
  return (
    <section
      aria-labelledby="testimonials-heading"
      className="border-b border-border-subtle bg-[#f7f9f7] py-14 sm:py-16 lg:py-20"
    >
      <Container>
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-semibold tracking-[0.2em] text-[#5f7a6f] uppercase">
            Testimonials
          </p>
          <h2
            id="testimonials-heading"
            className="mt-2 font-serif text-3xl font-semibold tracking-tight text-text-primary sm:text-4xl"
          >
            Loved by Event Hosts
          </h2>
        </div>

        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {TESTIMONIALS.map((item) => (
            <article
              key={item.name}
              className="flex flex-col justify-between rounded-3xl border border-border-subtle bg-white p-6 shadow-sm"
            >
              <div>
                <div className="flex items-center gap-1 text-[#eab308]" aria-label="5 out of 5 stars">
                  {[0, 1, 2, 3, 4].map((star) => (
                    <Star key={star} className="h-4 w-4 fill-current" aria-hidden="true" />
                  ))}
                </div>
                <p className="mt-4 text-sm leading-6 text-text-secondary">
                  &ldquo;{item.quote}&rdquo;
                </p>
              </div>

              <div className="mt-6 flex items-center gap-3 border-t border-border-subtle pt-4">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#edf6f1] text-xs font-bold text-[#12392e]">
                  {item.initials}
                </span>
                <div>
                  <p className="text-sm font-semibold text-text-primary">{item.name}</p>
                  <p className="text-xs text-[#6f827a]">{item.role}</p>
                </div>
              </div>
            </article>
          ))}
        </div>
      </Container>
    </section>
  );
}
