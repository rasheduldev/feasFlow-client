"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  ArrowRight,
  ImageIcon,
  Search,
  Users,
  UtensilsCrossed,
  X,
} from "lucide-react";

import { NoticeBanner } from "@/components/dashboard/booking-ui";
import { publicApiFetch } from "@/lib/api-client";
import { formatMoney } from "@/lib/booking-types";

type PackageRecord = {
  id: string;
  name: string;
  slug: string;
  description: string;
  categoryName: string;
  image: string;
  pricePerPerson: number;
  minimumGuestCount: number;
  menuItems: { name: string }[];
};

type PackagesMeta = {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  categories: string[];
  priceRange: { min: number; max: number };
};

function shortText(value: string, max = 110) {
  const text = (value || "").trim();
  if (text.length <= max) return text;
  return `${text.slice(0, max).trimEnd()}...`;
}

export default function CustomerPackagesPage() {
  const [packages, setPackages] = useState<PackageRecord[]>([]);
  const [meta, setMeta] = useState<PackagesMeta>({
    total: 0,
    page: 1,
    limit: 9,
    totalPages: 1,
    categories: [],
    priceRange: { min: 0, max: 0 },
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("all");
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [sort, setSort] = useState<"newest" | "price_asc" | "price_desc">("newest");
  const [page, setPage] = useState(1);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setPage(1);
      setSearch(searchInput.trim());
    }, 350);
    return () => window.clearTimeout(timer);
  }, [searchInput]);

  useEffect(() => {
    const controller = new AbortController();
    async function load() {
      setLoading(true);
      setError(null);
      try {
        const params = new URLSearchParams();
        if (search) params.set("search", search);
        if (category && category !== "all") params.set("category", category);
        if (minPrice) params.set("minPrice", minPrice);
        if (maxPrice) params.set("maxPrice", maxPrice);
        if (sort !== "newest") params.set("sort", sort);
        params.set("page", String(page));
        params.set("limit", "9");

        const res = await publicApiFetch<PackageRecord[]>(`/packages?${params.toString()}`, {
          signal: controller.signal,
        });
        if (controller.signal.aborted) return;
        setPackages((res.data as PackageRecord[]) || []);
        if (res.meta) setMeta(res.meta as PackagesMeta);
      } catch (e) {
        if (controller.signal.aborted) return;
        setError(e instanceof Error ? e.message : "Failed to load catering packages.");
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }
    void load();
    return () => controller.abort();
  }, [search, category, minPrice, maxPrice, sort, page]);

  const hasFilters =
    Boolean(search) || category !== "all" || Boolean(minPrice) || Boolean(maxPrice) || sort !== "newest";

  function clearFilters() {
    setSearchInput("");
    setSearch("");
    setCategory("all");
    setMinPrice("");
    setMaxPrice("");
    setSort("newest");
    setPage(1);
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-serif text-2xl font-semibold text-text-primary">
            Explore Catering Packages
          </h2>
          <p className="mt-1 text-sm text-text-secondary">
            Compare curated menus, per-person pricing, and guest minimums, then open any package to
            submit a booking request.
          </p>
        </div>
        <p className="rounded-full border border-border-subtle bg-white px-3.5 py-1.5 text-xs font-semibold text-text-secondary">
          {meta.total} available package{meta.total === 1 ? "" : "s"}
        </p>
      </div>

      {error && <NoticeBanner notice={{ type: "error", text: error }} />}

      <section className="rounded-3xl border border-border-subtle bg-white p-5 shadow-sm sm:p-6">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          <div className="relative lg:col-span-2">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6f827a]" />
            <input
              type="search"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search packages by name..."
              className="w-full rounded-xl border border-border-subtle bg-white py-2.5 pl-9 pr-3 text-sm text-text-primary focus:border-[#12392e] focus:outline-none"
            />
          </div>

          <select
            aria-label="Filter by category"
            value={category}
            onChange={(e) => {
              setCategory(e.target.value);
              setPage(1);
            }}
            className="rounded-xl border border-border-subtle bg-white px-3 py-2.5 text-sm text-text-primary focus:border-[#12392e] focus:outline-none"
          >
            <option value="all">All categories</option>
            {(meta.categories || []).map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>

          <div className="flex gap-2">
            <input
              type="number"
              min={0}
              aria-label="Minimum price per person"
              value={minPrice}
              onChange={(e) => {
                setMinPrice(e.target.value);
                setPage(1);
              }}
              placeholder="Min BDT"
              className="w-full rounded-xl border border-border-subtle bg-white px-3 py-2.5 text-sm text-text-primary focus:border-[#12392e] focus:outline-none"
            />
            <input
              type="number"
              min={0}
              aria-label="Maximum price per person"
              value={maxPrice}
              onChange={(e) => {
                setMaxPrice(e.target.value);
                setPage(1);
              }}
              placeholder="Max BDT"
              className="w-full rounded-xl border border-border-subtle bg-white px-3 py-2.5 text-sm text-text-primary focus:border-[#12392e] focus:outline-none"
            />
          </div>

          <div className="flex gap-2">
            <select
              aria-label="Sort packages"
              value={sort}
              onChange={(e) => {
                setSort(e.target.value as "newest" | "price_asc" | "price_desc");
                setPage(1);
              }}
              className="w-full rounded-xl border border-border-subtle bg-white px-3 py-2.5 text-sm text-text-primary focus:border-[#12392e] focus:outline-none"
            >
              <option value="newest">Newest</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
            </select>

            {hasFilters && (
              <button
                type="button"
                onClick={clearFilters}
                aria-label="Clear filters"
                className="inline-flex shrink-0 items-center justify-center rounded-xl border border-border-subtle px-3 py-2.5 text-xs font-semibold text-text-secondary hover:bg-[#f4f8f6]"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            )}
          </div>
        </div>
      </section>

      {loading ? (
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <div
              key={i}
              className="h-[390px] animate-pulse rounded-3xl border border-border-subtle bg-white p-4"
            >
              <div className="h-44 rounded-2xl bg-[#e8eeeb]" />
              <div className="mt-4 h-5 w-2/3 rounded bg-[#e8eeeb]" />
              <div className="mt-2 h-4 w-full rounded bg-[#e8eeeb]" />
              <div className="mt-2 h-4 w-5/6 rounded bg-[#e8eeeb]" />
            </div>
          ))}
        </div>
      ) : packages.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-[#d4e2db] bg-white px-6 py-14 text-center shadow-sm">
          <p className="font-serif text-xl font-semibold text-text-primary">
            No matching catering packages
          </p>
          <p className="mt-2 text-sm text-text-secondary">
            Try adjusting your search keywords, category, or price range.
          </p>
          {hasFilters && (
            <button
              type="button"
              onClick={clearFilters}
              className="mt-5 inline-flex items-center rounded-xl bg-[#a8f070] px-4 py-2 text-sm font-bold text-[#12392e] hover:bg-[#96de5d]"
            >
              Clear Filters
            </button>
          )}
        </div>
      ) : (
        <>
          <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {packages.map((pkg) => (
              <article
                key={pkg.id}
                className="flex flex-col overflow-hidden rounded-3xl border border-border-subtle bg-white shadow-sm transition-all hover:-translate-y-0.5 hover:border-[#cfe0d7] hover:shadow-[0_14px_30px_rgba(17,57,46,0.08)]"
              >
                <div className="relative aspect-[16/10] bg-[#e8eeeb]">
                  {pkg.image ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={pkg.image}
                      alt={pkg.name}
                      className="h-full w-full object-cover"
                      loading="lazy"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center text-[#7a8c86]">
                      <ImageIcon className="h-10 w-10" aria-hidden="true" />
                    </div>
                  )}
                  <span className="absolute left-3.5 top-3.5 rounded-full bg-white/95 px-3 py-1 text-[11px] font-semibold text-[#12392e] shadow-xs">
                    {pkg.categoryName || "Catering"}
                  </span>
                </div>

                <div className="flex flex-1 flex-col p-5">
                  <h3 className="font-serif text-xl font-semibold text-text-primary">
                    {pkg.name}
                  </h3>
                  <p className="mt-2 flex-1 text-sm leading-6 text-text-secondary">
                    {shortText(pkg.description)}
                  </p>

                  <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-border-subtle pt-4 text-xs text-text-secondary">
                    <div>
                      <span className="font-serif text-xl font-semibold text-[#12392e]">
                        {formatMoney(pkg.pricePerPerson)}
                      </span>{" "}
                      <span>/ guest</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="inline-flex items-center gap-1">
                        <Users className="h-3.5 w-3.5 text-[#5f7a6f]" aria-hidden="true" />
                        Min {pkg.minimumGuestCount}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <UtensilsCrossed className="h-3.5 w-3.5 text-[#5f7a6f]" aria-hidden="true" />
                        {pkg.menuItems?.length || 0} items
                      </span>
                    </div>
                  </div>

                  <Link
                    href={`/packages/${pkg.id}`}
                    className="mt-4 inline-flex items-center justify-center gap-2 rounded-xl bg-[#a8f070] px-4 py-2.5 text-sm font-bold text-[#12392e] transition-colors hover:bg-[#96de5d]"
                  >
                    View Details &amp; Book
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                </div>
              </article>
            ))}
          </div>

          {meta.totalPages > 1 && (
            <div className="flex items-center justify-between rounded-2xl border border-border-subtle bg-white px-5 py-3.5 text-sm">
              <p className="text-text-secondary">
                Page {meta.page} of {meta.totalPages} ({meta.total} packages)
              </p>
              <div className="flex gap-2">
                <button
                  type="button"
                  disabled={page <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  className="rounded-lg border border-border-subtle px-3 py-1.5 text-xs font-semibold disabled:opacity-40"
                >
                  Previous
                </button>
                <button
                  type="button"
                  disabled={page >= meta.totalPages}
                  onClick={() => setPage((p) => Math.min(meta.totalPages, p + 1))}
                  className="rounded-lg border border-border-subtle px-3 py-1.5 text-xs font-semibold disabled:opacity-40"
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
