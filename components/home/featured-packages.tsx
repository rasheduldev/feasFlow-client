"use client";

import Image from "next/image";
import Link from "next/link";
import { memo, useEffect, useState } from "react";
import { ArrowRight, ImageIcon, Users } from "lucide-react";

import { Container } from "@/components/ui/container";
import { getApiBaseUrl } from "@/lib/api-client";
import { formatMoney } from "@/lib/booking-types";

type FeaturedPackage = {
  id: string;
  name: string;
  description: string;
  categoryName: string;
  image: string;
  pricePerPerson: number;
  minimumGuestCount: number;
};

function shortText(value: string, max = 115) {
  const text = (value || "").trim();
  if (text.length <= max) return text;
  return `${text.slice(0, max).trimEnd()}...`;
}

function isUnsplashUrl(url: string) {
  return url.startsWith("https://images.unsplash.com/");
}

const FeaturedPackageCard = memo(function FeaturedPackageCard({
  pkg,
}: {
  pkg: FeaturedPackage;
}) {
  return (
    <article className="group flex flex-col overflow-hidden rounded-3xl border border-border-subtle bg-white shadow-sm transition-[transform,box-shadow] duration-200 hover:-translate-y-1 hover:border-[#cfe0d7] hover:shadow-[0_16px_36px_rgba(17,57,46,0.09)]">
      <div className="relative aspect-[16/10] overflow-hidden bg-[#e8eeeb]">
        {pkg.image ? (
          <Image
            src={pkg.image}
            alt={pkg.name}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            unoptimized={!isUnsplashUrl(pkg.image)}
            className="object-cover transition-transform duration-300 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-[#7a8c86]">
            <ImageIcon className="h-10 w-10" aria-hidden="true" />
          </div>
        )}
        <span className="absolute left-3.5 top-3.5 rounded-full bg-[#12392e]/95 px-3 py-1 text-[11px] font-semibold text-white">
          {pkg.categoryName || "Catering"}
        </span>
      </div>

      <div className="flex flex-1 flex-col p-5 sm:p-6">
        <h3 className="font-serif text-xl font-semibold text-text-primary">{pkg.name}</h3>
        <p className="mt-2 flex-1 text-sm leading-6 text-text-secondary">
          {shortText(pkg.description)}
        </p>

        <div className="mt-5 flex items-end justify-between gap-3 border-t border-border-subtle pt-4">
          <div>
            <p className="text-[10px] font-semibold tracking-wider text-[#6f827a] uppercase">
              Fixed price
            </p>
            <p className="mt-0.5 text-sm text-text-secondary">
              <span className="font-serif text-xl font-semibold text-[#12392e]">
                {formatMoney(pkg.pricePerPerson)}
              </span>{" "}
              / person
            </p>
          </div>

          <div className="text-right">
            <p className="text-[10px] font-semibold tracking-wider text-[#6f827a] uppercase">
              Min. guests
            </p>
            <p className="mt-0.5 inline-flex items-center gap-1.5 text-sm font-semibold text-text-primary">
              <Users className="h-3.5 w-3.5 text-[#5f7a6f]" aria-hidden="true" />
              {pkg.minimumGuestCount}
            </p>
          </div>
        </div>

        <Link
          href={`/packages/${pkg.id}`}
          className="mt-5 inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-[#12392e] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#0d2c23]"
        >
          View Details
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </div>
    </article>
  );
});

export function FeaturedPackages() {
  const [packages, setPackages] = useState<FeaturedPackage[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    async function load() {
      setLoading(true);
      setError(null);
      try {
        const res = await fetch(`${getApiBaseUrl()}/packages?limit=6&summary=true`, {
          signal: controller.signal,
          cache: "default",
        });
        const body = (await res.json().catch(() => ({}))) as {
          data?: FeaturedPackage[];
          message?: string;
        };
        if (!res.ok) {
          throw new Error(body.message || "Unable to load featured packages.");
        }
        if (controller.signal.aborted) return;
        setPackages(body.data || []);
      } catch (e) {
        if (controller.signal.aborted) return;
        setError(e instanceof Error ? e.message : "Unable to load featured packages.");
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }
    void load();
    return () => controller.abort();
  }, []);

  return (
    <section
      aria-labelledby="featured-packages-heading"
      className="border-b border-border-subtle bg-white py-14 sm:py-16 lg:py-20"
    >
      <Container>
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-semibold tracking-[0.2em] text-[#5f7a6f] uppercase">
            Curated menus
          </p>
          <h2
            id="featured-packages-heading"
            className="mt-2 font-serif text-3xl font-semibold tracking-tight text-text-primary sm:text-4xl"
          >
            Featured Catering Packages
          </h2>
          <p className="mt-3 text-sm leading-6 text-text-secondary sm:text-base">
            Fixed per-person pricing with complete menu transparency. No surprise fees or
            negotiations.
          </p>
        </div>

        {loading ? (
          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {[0, 1, 2, 3, 4, 5].map((i) => (
              <div
                key={i}
                className="h-[410px] animate-pulse rounded-3xl border border-border-subtle bg-[#fbfdfb] p-4"
              >
                <div className="h-44 rounded-2xl bg-[#e8eeeb]" />
                <div className="mt-4 h-6 w-2/3 rounded bg-[#e8eeeb]" />
                <div className="mt-2 h-4 w-full rounded bg-[#e8eeeb]" />
                <div className="mt-2 h-4 w-4/5 rounded bg-[#e8eeeb]" />
                <div className="mt-6 h-10 rounded-xl bg-[#e8eeeb]" />
              </div>
            ))}
          </div>
        ) : error ? (
          <div className="mt-10 rounded-3xl border border-[#f2cfca] bg-[#fdf2f0] px-6 py-10 text-center text-sm text-[#9b2c23]">
            {error}
          </div>
        ) : packages.length === 0 ? (
          <div className="mt-10 rounded-3xl border border-dashed border-[#d4e2db] bg-[#fbfdfb] px-6 py-14 text-center">
            <p className="font-serif text-xl font-semibold text-text-primary">
              No catering packages available yet
            </p>
            <p className="mt-2 text-sm text-text-secondary">
              Check back soon as our catering partners publish new menus.
            </p>
          </div>
        ) : (
          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {packages.map((pkg) => (
              <FeaturedPackageCard key={pkg.id} pkg={pkg} />
            ))}
          </div>
        )}

        <div className="mt-10 text-center">
          <Link
            href="/packages"
            className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl bg-[#a8f070] px-6 py-3 text-sm font-bold text-[#12392e] shadow-sm transition-colors hover:bg-[#96de5d]"
          >
            Browse All Catering Packages
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </Container>
    </section>
  );
}
