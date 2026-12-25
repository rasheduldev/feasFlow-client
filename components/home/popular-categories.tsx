"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  Briefcase,
  Cake,
  ChevronRight,
  Heart,
  Sparkles,
  Trees,
  Users,
  UtensilsCrossed,
} from "lucide-react";

import { Container } from "@/components/ui/container";
import { publicApiFetch } from "@/lib/api-client";

type CategoryItem = {
  id: string;
  name: string;
  slug: string;
  description: string;
  image: string;
  icon: string;
  isActive: boolean;
  packageCount: number;
};

const ICON_MAP = {
  utensils: UtensilsCrossed,
  heart: Heart,
  briefcase: Briefcase,
  cake: Cake,
  trees: Trees,
  users: Users,
  sparkles: Sparkles,
} as const;

function CategoryGlyph({ icon }: { icon: string }) {
  const Icon = ICON_MAP[icon as keyof typeof ICON_MAP] || UtensilsCrossed;
  return <Icon className="h-8 w-8 text-[#a8f070]" aria-hidden="true" />;
}

export function PopularCategories() {
  const [categories, setCategories] = useState<CategoryItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const controller = new AbortController();
    async function load() {
      setLoading(true);
      try {
        const res = await publicApiFetch<CategoryItem[]>("/categories", {
          signal: controller.signal,
        });
        if (controller.signal.aborted) return;
        const active = (res.data || []).filter((c) => c.isActive !== false);
        setCategories(active);
      } catch {
        if (!controller.signal.aborted) setCategories([]);
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }
    void load();
    return () => controller.abort();
  }, []);

  return (
    <section
      aria-labelledby="popular-categories-heading"
      className="border-b border-border-subtle bg-[#f7f9f7] py-14 sm:py-16 lg:py-20"
    >
      <Container>
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold tracking-[0.2em] text-[#5f7a6f] uppercase">
              Explore by occasion
            </p>
            <h2
              id="popular-categories-heading"
              className="mt-2 font-serif text-3xl font-semibold tracking-tight text-text-primary sm:text-4xl"
            >
              Popular Catering Categories
            </h2>
          </div>

          <Link
            href="/packages"
            className="inline-flex items-center gap-1 text-sm font-semibold text-[#12392e] transition-colors hover:text-[#0b4f3c]"
          >
            View All Packages
            <ChevronRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        {loading ? (
          <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
            {[0, 1, 2, 3, 4].map((i) => (
              <div
                key={i}
                className="h-[240px] animate-pulse rounded-2xl bg-[#e6ece9]"
              />
            ))}
          </div>
        ) : categories.length === 0 ? (
          <div className="mt-8 rounded-2xl border border-dashed border-[#d4e2db] bg-white px-6 py-10 text-center text-sm text-text-secondary">
            Catering categories will appear here once added by an administrator.
          </div>
        ) : (
          <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
            {categories.map((cat) => (
              <Link
                key={cat.id}
                href={`/packages?category=${encodeURIComponent(cat.name)}`}
                className="group relative flex h-[240px] flex-col justify-end overflow-hidden rounded-2xl border border-border-subtle bg-[#12392e] shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_16px_36px_rgba(17,57,46,0.18)]"
              >
                {cat.image ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={cat.image}
                    alt={cat.name}
                    loading="lazy"
                    className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                ) : (
                  <div className="absolute inset-0 flex items-center justify-center bg-[linear-gradient(145deg,#12392e_0%,#1c5243_100%)]">
                    <CategoryGlyph icon={cat.icon} />
                  </div>
                )}

                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-[linear-gradient(180deg,rgba(13,42,33,0.08)_0%,rgba(13,42,33,0.35)_45%,rgba(13,42,33,0.92)_100%)]"
                />

                <div className="relative p-4 text-white">
                  <h3 className="font-serif text-lg font-semibold leading-snug text-white">
                    {cat.name}
                  </h3>
                  <p className="mt-1 line-clamp-2 text-xs leading-4.5 text-white/80">
                    {cat.description}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        )}
      </Container>
    </section>
  );
}
