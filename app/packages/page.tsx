"use client";

import Image from "next/image";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useMemo, useState } from "react";
import { ChevronDown, Search, SlidersHorizontal, Users, X } from "lucide-react";

import { getApiBaseUrl } from "@/lib/api-client";
import { Container } from "@/components/ui/container";
import { cn } from "@/lib/utils";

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

const SORT_OPTIONS = [
  { value: "newest", label: "Newest" },
  { value: "price_asc", label: "Price: Low to High" },
  { value: "price_desc", label: "Price: High to Low" },
] as const;

function formatMoney(value: number) {
  const formatted = new Intl.NumberFormat("en-US", {
    maximumFractionDigits: 0,
  }).format(value || 0);
  return `${formatted} BDT`;
}

function shortText(value: string, max = 120) {
  const text = (value || "").trim();
  if (text.length <= max) return text;
  return `${text.slice(0, max).trimEnd()}...`;
}

function PackagesPageContent() {
  const searchParams = useSearchParams();
  const initialCategory = searchParams.get("category") || "all";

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
  const [category, setCategory] = useState(initialCategory);
  const [minPriceInput, setMinPriceInput] = useState("");
  const [maxPriceInput, setMaxPriceInput] = useState("");
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [sort, setSort] = useState<"newest" | "price_asc" | "price_desc">("newest");
  const [page, setPage] = useState(1);
  const [showFilters, setShowFilters] = useState(false);

  useEffect(() => {
    setCategory(initialCategory);
    setPage(1);
  }, [initialCategory]);

  // Debounce search and price inputs without triggering a redundant fetch on initial mount.
  useEffect(() => {
    const nextSearch = searchInput.trim();
    if (nextSearch === search) return;
    const t = window.setTimeout(() => {
      setPage(1);
      setSearch(nextSearch);
    }, 350);
    return () => window.clearTimeout(t);
  }, [searchInput, search]);

  useEffect(() => {
    if (minPriceInput === minPrice && maxPriceInput === maxPrice) return;
    const t = window.setTimeout(() => {
      setPage(1);
      setMinPrice(minPriceInput);
      setMaxPrice(maxPriceInput);
    }, 350);
    return () => window.clearTimeout(t);
  }, [minPriceInput, maxPriceInput, minPrice, maxPrice]);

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

        const res = await fetch(`${getApiBaseUrl()}/packages?${params.toString()}`, {
          signal: controller.signal,
          cache: "default",
        });
        const body = (await res.json().catch(() => ({}))) as {
          data?: PackageRecord[];
          meta?: PackagesMeta;
          message?: string;
        };
        if (!res.ok) {
          throw new Error(body.message || "Failed to load packages.");
        }
        if (controller.signal.aborted) return;
        setPackages(body.data || []);
        if (body.meta) setMeta(body.meta);
      } catch (e) {
        if (controller.signal.aborted) return;
        setError(e instanceof Error ? e.message : "Failed to load packages.");
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }
    void load();
    return () => controller.abort();
  }, [search, category, minPrice, maxPrice, sort, page]);

  const hasActiveFilters =
    search.length > 0 || category !== "all" || minPrice !== "" || maxPrice !== "" || sort !== "newest";

  function clearFilters() {
    setSearchInput("");
    setSearch("");
    setCategory("all");
    setMinPriceInput("");
    setMaxPriceInput("");
    setMinPrice("");
    setMaxPrice("");
    setSort("newest");
    setPage(1);
  }

  const pageNumbers = useMemo(() => {
    const total = meta.totalPages;
    const current = meta.page;
    const pages: number[] = [];
    const start = Math.max(1, current - 2);
    const end = Math.min(total, start + 4);
    const adjustedStart = Math.max(1, end - 4);
    for (let i = adjustedStart; i <= end; i++) pages.push(i);
    return pages;
  }, [meta.page, meta.totalPages]);

  const activeCategoryLabel = category === "all" ? "All categories" : category;

  return (
    <main className="bg-[#f7f9f7]">
      {/* Hero */}
      <section className="border-b border-[#dce8e2] bg-[#11392e] text-white">
        <Container className="py-10 sm:py-12 lg:py-14">
          <p className="inline-flex items-center gap-2 rounded-full border border-[#a8f070]/30 bg-[#a8f070]/10 px-4 py-2 text-[11px] font-semibold tracking-[0.22em] text-[#c7f7a3] uppercase">
            <span className="h-1.5 w-1.5 rounded-full bg-[#a8f070]" aria-hidden="true" />
            Catering Services
          </p>
          <h1 className="mt-4 max-w-3xl font-serif text-3xl font-semibold leading-[1.15] tracking-tight sm:text-4xl">
            Find the perfect package for your <span className="text-[#a8f070]">next event.</span>
          </h1>
          <p className="mt-4 max-w-2xl text-sm leading-7 text-[#d4e4dc] sm:text-base">
            Browse curated catering packages for weddings, corporate events, birthdays, and family gatherings.
            Compare menus, pricing, and guest minimums before you book.
          </p>
        </Container>
      </section>

      <Container className="py-8 sm:py-10 lg:py-12">
        {/* Filters */}
        <div className="rounded-2xl border border-border-subtle bg-white p-4 shadow-sm sm:p-5">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-end">
            <div className="flex-1">
              <label htmlFor="package-search" className="block text-sm font-medium text-text-primary">
                Search packages
              </label>
              <div className="relative mt-2">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6f827a]" aria-hidden="true" />
                <input
                  id="package-search"
                  type="search"
                  value={searchInput}
                  onChange={(e) => setSearchInput(e.target.value)}
                  placeholder="Search by package name..."
                  className="min-h-[46px] w-full rounded-xl border border-border-subtle bg-[#fbfdfb] py-2.5 pl-10 pr-4 text-sm text-text-primary outline-none transition focus:border-[#8fbda8] focus:ring-2 focus:ring-[#dcefe6]"
                />
              </div>
            </div>

            <div className="flex items-center justify-between gap-3 lg:hidden">
              <button
                type="button"
                onClick={() => setShowFilters((v) => !v)}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-border-subtle px-4 py-2 text-sm font-semibold text-text-primary hover:bg-surface-muted"
              >
                <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
                Filters
                {hasActiveFilters && <span className="h-2 w-2 rounded-full bg-[#7ac24a]" aria-label="Filters active" />}
              </button>
              {hasActiveFilters && (
                <button type="button" onClick={clearFilters} className="text-sm font-medium text-[#12392e] underline underline-offset-4">
                  Clear filters
                </button>
              )}
            </div>

            <div className={cn("grid gap-4 sm:grid-cols-2 lg:grid lg:grid-cols-4 lg:items-end", showFilters ? "grid" : "hidden lg:grid")}>
              <div>
                <label htmlFor="package-category" className="block text-sm font-medium text-text-primary">Category</label>
                <div className="relative mt-2">
                  <select
                    id="package-category"
                    value={category}
                    onChange={(e) => { setCategory(e.target.value); setPage(1); }}
                    className="min-h-[46px] w-full appearance-none rounded-xl border border-border-subtle bg-[#fbfdfb] px-3.5 py-2.5 pr-10 text-sm text-text-primary outline-none transition focus:border-[#8fbda8] focus:ring-2 focus:ring-[#dcefe6]"
                  >
                    <option value="all">All categories</option>
                    {meta.categories.map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                  <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6f827a]" aria-hidden="true" />
                </div>
              </div>

              <div>
                <label htmlFor="package-min-price" className="block text-sm font-medium text-text-primary">Min price (BDT)</label>
                <input
                  id="package-min-price"
                  type="number"
                  min="0"
                  inputMode="numeric"
                  placeholder={meta.priceRange.min ? `From ${meta.priceRange.min} BDT` : "Min BDT"}
                  value={minPriceInput}
                  onChange={(e) => setMinPriceInput(e.target.value)}
                  className="mt-2 min-h-[46px] w-full rounded-xl border border-border-subtle bg-[#fbfdfb] px-3.5 py-2.5 text-sm text-text-primary outline-none transition focus:border-[#8fbda8] focus:ring-2 focus:ring-[#dcefe6]"
                />
              </div>

              <div>
                <label htmlFor="package-max-price" className="block text-sm font-medium text-text-primary">Max price (BDT)</label>
                <input
                  id="package-max-price"
                  type="number"
                  min="0"
                  inputMode="numeric"
                  placeholder={meta.priceRange.max ? `Up to ${meta.priceRange.max} BDT` : "Max BDT"}
                  value={maxPriceInput}
                  onChange={(e) => setMaxPriceInput(e.target.value)}
                  className="mt-2 min-h-[46px] w-full rounded-xl border border-border-subtle bg-[#fbfdfb] px-3.5 py-2.5 text-sm text-text-primary outline-none transition focus:border-[#8fbda8] focus:ring-2 focus:ring-[#dcefe6]"
                />
              </div>

              <div>
                <label htmlFor="package-sort" className="block text-sm font-medium text-text-primary">Sort by</label>
                <div className="relative mt-2">
                  <select
                    id="package-sort"
                    value={sort}
                    onChange={(e) => { setSort(e.target.value as typeof sort); setPage(1); }}
                    className="min-h-[46px] w-full appearance-none rounded-xl border border-border-subtle bg-[#fbfdfb] px-3.5 py-2.5 pr-10 text-sm text-text-primary outline-none transition focus:border-[#8fbda8] focus:ring-2 focus:ring-[#dcefe6]"
                  >
                    {SORT_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>{opt.label}</option>
                    ))}
                  </select>
                  <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6f827a]" aria-hidden="true" />
                </div>
              </div>
            </div>
          </div>

          <div className="mt-4 flex flex-col gap-3 border-t border-border-subtle pt-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm text-text-secondary">
              {loading ? (
                "Loading packages..."
              ) : (
                <>
                  Showing <span className="font-semibold text-text-primary">{packages.length}</span> of{" "}
                  <span className="font-semibold text-text-primary">{meta.total}</span> available package{meta.total === 1 ? "" : "s"}
                  {category !== "all" ? <span> in <span className="font-medium text-text-primary">{activeCategoryLabel}</span></span> : null}
                </>
              )}
            </p>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={clearFilters}
                className="inline-flex items-center gap-2 self-start text-sm font-semibold text-[#12392e] transition-colors hover:text-[#0c2d24]"
              >
                <X className="h-4 w-4" aria-hidden="true" />
                Clear filters
              </button>
            )}
          </div>
        </div>

        {/* Results */}
        <div className="mt-8">
          {error ? (
            <div className="rounded-2xl border border-[#f1d2ce] bg-[#fdf5f4] p-6 text-sm text-[#a63a2f]">
              <p className="font-semibold">Could not load packages</p>
              <p className="mt-1">{error}</p>
              <button
                type="button"
                onClick={() => { setPage(1); setSearchInput((v) => v); setError(null); window.location.reload(); }}
                className="mt-4 inline-flex min-h-[40px] items-center rounded-[10px] border border-[#e7c9c5] px-4 py-2 font-semibold text-[#8f3027] hover:bg-white"
              >
                Reload page
              </button>
            </div>
          ) : loading ? (
            <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="overflow-hidden rounded-2xl border border-border-subtle bg-white shadow-sm">
                  <div className="h-56 animate-pulse bg-[#e8eeeb]" />
                  <div className="space-y-3 p-5">
                    <div className="h-3 w-20 animate-pulse rounded bg-[#e8eeeb]" />
                    <div className="h-5 w-3/4 animate-pulse rounded bg-[#e8eeeb]" />
                    <div className="h-4 w-full animate-pulse rounded bg-[#e8eeeb]" />
                    <div className="h-4 w-2/3 animate-pulse rounded bg-[#e8eeeb]" />
                    <div className="flex gap-4 pt-2">
                      <div className="h-4 w-24 animate-pulse rounded bg-[#e8eeeb]" />
                      <div className="h-4 w-24 animate-pulse rounded bg-[#e8eeeb]" />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : packages.length === 0 ? (
            <div className="rounded-3xl border border-dashed border-[#d4e2db] bg-white px-6 py-16 text-center">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#edf6f1] text-[#12392e]">
                <Search className="h-6 w-6" aria-hidden="true" />
              </div>
              <h2 className="mt-5 font-serif text-2xl font-semibold text-text-primary">No packages found</h2>
              <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-text-secondary">
                {hasActiveFilters
                  ? "Try adjusting your search, category, or price range to see more catering packages."
                  : "There are no catering packages available right now. Please check back soon."}
              </p>
              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={clearFilters}
                  className="mt-6 inline-flex min-h-[44px] items-center justify-center rounded-[10px] bg-[#a8f070] px-5 py-2.5 text-sm font-bold text-[#12392e] hover:bg-[#96de5d]"
                >
                  Clear all filters
                </button>
              )}
            </div>
          ) : (
            <>
              <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
                {packages.map((pkg) => (
                  <article
                    key={pkg.id}
                    className="group flex flex-col overflow-hidden rounded-2xl border border-border-subtle bg-white shadow-[0_2px_10px_rgba(20,38,31,0.04)] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_14px_30px_rgba(20,38,31,0.08)]"
                  >
                    <Link href={`/packages/${pkg.id}`} className="relative block aspect-[4/3] overflow-hidden bg-[#e8eeeb]">
                      <Image
                        src={pkg.image}
                        alt={pkg.name}
                        fill
                        sizes="(max-width: 768px) 100vw, (max-width: 1280px) 50vw, 33vw"
                        unoptimized={!pkg.image.startsWith("https://images.unsplash.com/")}
                        className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                      />
                      <div className="absolute left-4 top-4">
                        <span className="inline-flex items-center rounded-full bg-white/95 px-3 py-1 text-[11px] font-semibold tracking-wide text-[#12392e] shadow-sm">
                          {pkg.categoryName || "Catering"}
                        </span>
                      </div>
                    </Link>

                    <div className="flex flex-1 flex-col p-5">
                      <div className="flex items-start justify-between gap-3">
                        <p className="text-[11px] font-semibold tracking-[0.16em] text-[#6d827a] uppercase">
                          {pkg.menuItems?.length || 0} menu item{(pkg.menuItems?.length || 0) === 1 ? "" : "s"}
                        </p>
                      </div>

                      <h2 className="mt-2 font-serif text-[1.45rem] font-semibold leading-tight tracking-tight text-text-primary">
                        <Link href={`/packages/${pkg.id}`} className="transition-colors hover:text-[#0b4f3c]">
                          {pkg.name}
                        </Link>
                      </h2>

                      <p className="mt-3 text-sm leading-6 text-text-secondary">
                        {shortText(pkg.description, 130)}
                      </p>

                      <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-border-subtle pt-4 text-sm">
                        <div>
                          <span className="font-semibold text-[#12392e]">{formatMoney(pkg.pricePerPerson)}</span>
                          <span className="text-text-secondary"> / person</span>
                        </div>
                        <div className="flex items-center gap-1.5 text-text-secondary">
                          <Users className="h-4 w-4 text-[#6f827a]" aria-hidden="true" />
                          <span>Min. <span className="font-medium text-text-primary">{pkg.minimumGuestCount}</span> guests</span>
                        </div>
                      </div>

                      <div className="mt-5">
                        <Link
                          href={`/packages/${pkg.id}`}
                          className="inline-flex min-h-[44px] w-full items-center justify-center rounded-[10px] border border-[#cfe0d7] bg-[#f7fbf9] px-4 py-2.5 text-sm font-semibold text-[#12392e] transition-colors hover:border-[#9fc4b1] hover:bg-[#edf6f1]"
                        >
                          View Details
                        </Link>
                      </div>
                    </div>
                  </article>
                ))}
              </div>

              {/* Pagination */}
              {meta.totalPages > 1 && (
                <nav aria-label="Pagination" className="mt-10 flex flex-col items-center justify-between gap-4 border-t border-border-subtle pt-6 sm:flex-row">
                  <p className="text-sm text-text-secondary">
                    Page <span className="font-semibold text-text-primary">{meta.page}</span> of{" "}
                    <span className="font-semibold text-text-primary">{meta.totalPages}</span>
                  </p>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setPage((p) => Math.max(1, p - 1))}
                      disabled={meta.page <= 1}
                      className="inline-flex min-h-[40px] items-center rounded-[10px] border border-border-subtle px-4 py-2 text-sm font-semibold text-text-primary transition-colors hover:bg-surface-muted disabled:cursor-not-allowed disabled:opacity-45"
                    >
                      Previous
                    </button>
                    <div className="hidden items-center gap-1 sm:flex">
                      {pageNumbers.map((n) => (
                        <button
                          key={n}
                          type="button"
                          onClick={() => setPage(n)}
                          aria-current={n === meta.page ? "page" : undefined}
                          className={cn(
                            "inline-flex h-10 min-w-10 items-center justify-center rounded-[10px] px-2 text-sm font-semibold transition-colors",
                            n === meta.page
                              ? "bg-[#12392e] text-white"
                              : "border border-border-subtle text-text-primary hover:bg-surface-muted",
                          )}
                        >
                          {n}
                        </button>
                      ))}
                    </div>
                    <button
                      type="button"
                      onClick={() => setPage((p) => Math.min(meta.totalPages, p + 1))}
                      disabled={meta.page >= meta.totalPages}
                      className="inline-flex min-h-[40px] items-center rounded-[10px] border border-border-subtle px-4 py-2 text-sm font-semibold text-text-primary transition-colors hover:bg-surface-muted disabled:cursor-not-allowed disabled:opacity-45"
                    >
                      Next
                    </button>
                  </div>
                </nav>
              )}
            </>
          )}
        </div>
      </Container>
    </main>
  );
}

export default function PackagesPage() {
  return (
    <Suspense fallback={<div className="min-h-[60vh] bg-[#f7f9f7]" />}>
      <PackagesPageContent />
    </Suspense>
  );
}
