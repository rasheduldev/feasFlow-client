"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import {
  ArrowLeft,
  CheckCircle2,
  ChefHat,
  Clock,
  ImageIcon,
  Phone,
  ShieldCheck,
  Users,
  UtensilsCrossed,
} from "lucide-react";

import { publicApiFetch } from "@/lib/api-client";
import { Container } from "@/components/ui/container";
import { cn } from "@/lib/utils";

type MenuItem = {
  name: string;
  image?: string;
  description?: string;
  foodCategory: string;
};

type PackageManager = {
  id: string;
  name: string;
  image: string | null;
  phone: string | null;
};

type PackageDetail = {
  id: string;
  name: string;
  slug: string;
  description: string;
  categoryName: string;
  image: string;
  images: string[];
  pricePerPerson: number;
  minimumGuestCount: number;
  menuItems: MenuItem[];
  additionalInfo: string;
  isActive: boolean;
  manager: PackageManager | null;
};

function formatMoney(value: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(value || 0);
}

export default function PackageDetailsPage() {
  const params = useParams<{ id: string }>();
  const id = typeof params?.id === "string" ? params.id : Array.isArray(params?.id) ? params.id[0] : "";

  const [pkg, setPkg] = useState<PackageDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeImage, setActiveImage] = useState(0);

  useEffect(() => {
    if (!id) return;
    const controller = new AbortController();
    async function load() {
      setLoading(true);
      setError(null);
      try {
        const res = await publicApiFetch<PackageDetail>(`/packages/${encodeURIComponent(id)}`, {
          signal: controller.signal,
        });
        if (controller.signal.aborted) return;
        setPkg((res.data as PackageDetail) || null);
      } catch (e) {
        if (controller.signal.aborted) return;
        setError(e instanceof Error ? e.message : "Failed to load package details.");
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }
    void load();
    return () => controller.abort();
  }, [id]);

  const gallery = useMemo(() => {
    if (!pkg) return [];
    const all = [pkg.image, ...(pkg.images || [])].filter((v): v is string => typeof v === "string" && v.trim().length > 0);
    return Array.from(new Set(all));
  }, [pkg]);

  useEffect(() => {
    setActiveImage(0);
  }, [pkg?.id]);

  if (loading) {
    return (
      <main className="bg-[#f7f9f7]">
        <Container className="py-8 sm:py-10 lg:py-12">
          <div className="h-5 w-36 animate-pulse rounded bg-[#e6ece9]" />
          <div className="mt-6 grid gap-8 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)]">
            <div className="space-y-4">
              <div className="aspect-[4/3] animate-pulse rounded-3xl bg-[#e6ece9]" />
              <div className="grid grid-cols-4 gap-3">
                {[0, 1, 2, 3].map((i) => <div key={i} className="aspect-[4/3] animate-pulse rounded-xl bg-[#e6ece9]" />)}
              </div>
            </div>
            <div className="space-y-4">
              <div className="h-4 w-24 animate-pulse rounded bg-[#e6ece9]" />
              <div className="h-10 w-3/4 animate-pulse rounded bg-[#e6ece9]" />
              <div className="h-4 w-full animate-pulse rounded bg-[#e6ece9]" />
              <div className="h-4 w-5/6 animate-pulse rounded bg-[#e6ece9]" />
              <div className="h-28 animate-pulse rounded-2xl bg-[#e6ece9]" />
              <div className="h-12 animate-pulse rounded-xl bg-[#e6ece9]" />
            </div>
          </div>
        </Container>
      </main>
    );
  }

  if (error || !pkg) {
    return (
      <main className="bg-[#f7f9f7]">
        <Container className="py-10 sm:py-14">
          <Link href="/packages" className="inline-flex items-center gap-2 text-sm font-semibold text-[#12392e] hover:text-[#0b4f3c]">
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Back to packages
          </Link>
          <div className="mt-8 rounded-3xl border border-[#e8ddd9] bg-white px-6 py-14 text-center shadow-sm">
            <p className="text-xs font-semibold tracking-[0.18em] text-[#8a5a52] uppercase">Package unavailable</p>
            <h1 className="mt-3 font-serif text-3xl font-semibold text-text-primary">We couldn&apos;t find this package</h1>
            <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-text-secondary">
              {error || "The package may have been removed or is no longer available."}
            </p>
            <Link
              href="/packages"
              className="mt-6 inline-flex min-h-[44px] items-center justify-center rounded-[10px] bg-[#a8f070] px-5 py-2.5 text-sm font-bold text-[#12392e] hover:bg-[#96de5d]"
            >
              Browse all packages
            </Link>
          </div>
        </Container>
      </main>
    );
  }

  const selectedImage = gallery[activeImage] || pkg.image;

  return (
    <main className="bg-[#f7f9f7]">
      <div className="border-b border-border-subtle bg-white">
        <Container className="py-4">
          <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-2 text-sm text-text-secondary">
            <Link href="/" className="transition-colors hover:text-text-primary">Home</Link>
            <span aria-hidden="true" className="text-[#9aa8a2]">/</span>
            <Link href="/packages" className="transition-colors hover:text-text-primary">Catering Services</Link>
            <span aria-hidden="true" className="text-[#9aa8a2]">/</span>
            <span className="font-medium text-text-primary">{pkg.name}</span>
          </nav>
        </Container>
      </div>

      <Container className="py-8 sm:py-10 lg:py-12">
        <Link href="/packages" className="inline-flex items-center gap-2 text-sm font-semibold text-[#12392e] transition-colors hover:text-[#0b4f3c]">
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to all packages
        </Link>

        <div className="mt-6 grid gap-8 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] lg:gap-10 xl:gap-14">
          <div>
            <div className="relative overflow-hidden rounded-3xl border border-border-subtle bg-[#e8eeeb] shadow-sm">
              <div className="aspect-[4/3]">
                {selectedImage ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={selectedImage} alt={pkg.name} className="h-full w-full object-cover" />
                ) : (
                  <div className="flex h-full items-center justify-center text-[#7a8c86]">
                    <ImageIcon className="h-14 w-14" aria-hidden="true" />
                  </div>
                )}
              </div>
              <div className="absolute left-4 top-4">
                <span className="inline-flex items-center rounded-full bg-white/95 px-3 py-1.5 text-[11px] font-semibold tracking-wide text-[#12392e] shadow-sm">
                  {pkg.categoryName || "Catering"}
                </span>
              </div>
            </div>

            {gallery.length > 1 && (
              <div className="mt-4 grid grid-cols-4 gap-3 sm:grid-cols-5">
                {gallery.map((img, index) => (
                  <button
                    key={`${img}-${index}`}
                    type="button"
                    onClick={() => setActiveImage(index)}
                    className={cn(
                      "relative aspect-[4/3] overflow-hidden rounded-xl border-2 bg-[#e8eeeb] transition-all",
                      index === activeImage
                        ? "border-[#12392e] ring-2 ring-[#a8f070]/50"
                        : "border-transparent opacity-75 hover:opacity-100",
                    )}
                    aria-label={`Show image ${index + 1}`}
                    aria-pressed={index === activeImage}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={img} alt="" className="h-full w-full object-cover" loading="lazy" />
                  </button>
                ))}
              </div>
            )}
          </div>

          <div>
            <p className="text-xs font-semibold tracking-[0.2em] text-[#5f7a6f] uppercase">
              {pkg.categoryName || "Catering package"}
            </p>
            <h1 className="mt-3 font-serif text-3xl font-semibold leading-tight tracking-tight text-text-primary sm:text-4xl lg:text-[2.75rem]">
              {pkg.name}
            </h1>
            <p className="mt-5 text-base leading-7 text-text-secondary">
              {pkg.description}
            </p>

            <div className="mt-7 rounded-2xl border border-border-subtle bg-white p-5 shadow-sm sm:p-6">
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                  <p className="text-sm font-medium text-text-secondary">Price per person</p>
                  <p className="mt-1 flex items-baseline gap-2">
                    <span className="font-serif text-4xl font-semibold text-[#12392e]">{formatMoney(pkg.pricePerPerson)}</span>
                    <span className="text-sm text-text-secondary">/ guest</span>
                  </p>
                </div>
                <div className="rounded-xl bg-[#f4f8f6] px-4 py-3">
                  <div className="flex items-center gap-2 text-sm text-text-secondary">
                    <Users className="h-4 w-4 text-[#5f7a6f]" aria-hidden="true" />
                    <span>Minimum guests</span>
                  </div>
                  <p className="mt-1 text-lg font-semibold text-text-primary">{pkg.minimumGuestCount} people</p>
                </div>
              </div>

              <div className="mt-5 grid gap-3 sm:grid-cols-2">
                <div className="flex items-start gap-3 rounded-xl bg-[#fbfdfb] px-4 py-3 ring-1 ring-border-subtle/70">
                  <UtensilsCrossed className="mt-0.5 h-4 w-4 text-[#5f7a6f]" aria-hidden="true" />
                  <div>
                    <p className="text-sm font-medium text-text-primary">{pkg.menuItems.length} included menu item{pkg.menuItems.length === 1 ? "" : "s"}</p>
                    <p className="text-xs text-text-secondary">See full menu below</p>
                  </div>
                </div>
                <div className="flex items-start gap-3 rounded-xl bg-[#fbfdfb] px-4 py-3 ring-1 ring-border-subtle/70">
                  <ShieldCheck className="mt-0.5 h-4 w-4 text-[#5f7a6f]" aria-hidden="true" />
                  <div>
                    <p className="text-sm font-medium text-text-primary">Transparent pricing</p>
                    <p className="text-xs text-text-secondary">Calculated by guest count</p>
                  </div>
                </div>
              </div>

              <button
                type="button"
                className="mt-6 inline-flex min-h-[48px] w-full items-center justify-center rounded-[10px] bg-[#a8f070] px-6 py-3 text-sm font-bold text-[#12392e] shadow-[0_10px_24px_rgba(17,57,46,0.14)] transition-all duration-200 hover:bg-[#96de5d]"
              >
                Book This Package
              </button>
              <p className="mt-3 text-center text-xs leading-5 text-text-secondary">
                You&apos;ll be able to choose your event date, guest count, and venue details on the next step.
              </p>
            </div>

            <div className="mt-6 rounded-2xl border border-border-subtle bg-white p-5 shadow-sm">
              <p className="text-xs font-semibold tracking-[0.16em] text-[#5f7a6f] uppercase">Provided by</p>
              <div className="mt-4 flex items-center gap-4">
                <div className="flex h-12 w-12 items-center justify-center overflow-hidden rounded-full bg-[#edf6f1] text-sm font-semibold text-[#12392e]">
                  {pkg.manager?.image ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={pkg.manager.image} alt={pkg.manager.name} className="h-full w-full object-cover" />
                  ) : (
                    <ChefHat className="h-5 w-5" aria-hidden="true" />
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-base font-semibold text-text-primary">
                    {pkg.manager?.name || "FeastFlow Catering Partner"}
                  </p>
                  <p className="mt-0.5 text-sm text-text-secondary">Catering Manager</p>
                </div>
              </div>
              {pkg.manager?.phone && (
                <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 border-t border-border-subtle pt-4 text-sm text-text-secondary">
                  <span className="inline-flex items-center gap-2">
                    <Phone className="h-4 w-4 text-[#6f827a]" aria-hidden="true" />
                    {pkg.manager.phone}
                  </span>
                </div>
              )}
              <p className="mt-4 text-xs leading-5 text-[#6f827a]">
                FeastFlow connects you with trusted catering partners. Booking requests are handled directly by the catering manager.
              </p>
            </div>
          </div>
        </div>

        <section className="mt-12 border-t border-border-subtle pt-10 sm:mt-14 sm:pt-12">
          <div className="max-w-3xl">
            <p className="text-xs font-semibold tracking-[0.18em] text-[#5f7a6f] uppercase">What&apos;s included</p>
            <h2 className="mt-3 font-serif text-3xl font-semibold tracking-tight text-text-primary sm:text-4xl">
              Included menu items
            </h2>
            <p className="mt-4 text-base leading-7 text-text-secondary">
              Review every food item included in this package before placing a booking request. The items below are part of the per-person price.
            </p>
          </div>

          {pkg.menuItems.length === 0 ? (
            <div className="mt-8 rounded-2xl border border-dashed border-[#d4e2db] bg-white px-6 py-10 text-center text-sm text-text-secondary">
              Menu items for this package will be available soon.
            </div>
          ) : (
            <div className="mt-8 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {pkg.menuItems.map((item, index) => (
                <article key={`${item.name}-${index}`} className="overflow-hidden rounded-2xl border border-border-subtle bg-white shadow-sm">
                  <div className="aspect-[16/10] bg-[#eef4f1]">
                    {item.image ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={item.image} alt={item.name} className="h-full w-full object-cover" loading="lazy" />
                    ) : (
                      <div className="flex h-full items-center justify-center bg-[linear-gradient(135deg,#f3f8f5_0%,#e9f1ec_100%)] text-[#7a8c86]">
                        <div className="text-center">
                          <UtensilsCrossed className="mx-auto h-8 w-8" aria-hidden="true" />
                          <p className="mt-2 text-xs font-medium tracking-wide text-[#6f827a] uppercase">{item.foodCategory || "Menu item"}</p>
                        </div>
                      </div>
                    )}
                  </div>
                  <div className="p-5">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <h3 className="text-lg font-semibold text-text-primary">{item.name}</h3>
                      {item.foodCategory && (
                        <span className="inline-flex items-center rounded-full bg-[#f1f7f4] px-2.5 py-1 text-[11px] font-semibold text-[#44685a]">
                          {item.foodCategory}
                        </span>
                      )}
                    </div>
                    <p className="mt-2 text-sm leading-6 text-text-secondary">
                      {item.description || "A delicious item included in this catering package."}
                    </p>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        <section className="mt-12 grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,0.9fr)] sm:mt-14">
          <div className="rounded-3xl border border-border-subtle bg-white p-6 shadow-sm sm:p-7">
            <p className="text-xs font-semibold tracking-[0.18em] text-[#5f7a6f] uppercase">Good to know</p>
            <h2 className="mt-3 font-serif text-2xl font-semibold tracking-tight text-text-primary">Additional information</h2>
            {pkg.additionalInfo ? (
              <p className="mt-4 whitespace-pre-line text-sm leading-7 text-text-secondary">{pkg.additionalInfo}</p>
            ) : (
              <p className="mt-4 text-sm leading-7 text-text-secondary">
                For setup details, serving style, and customization options, include your notes when you place a booking request. The catering manager will confirm availability before the event is finalized.
              </p>
            )}
          </div>

          <div className="rounded-3xl border border-[#d7e7df] bg-[#f3f8f5] p-6 sm:p-7">
            <p className="text-xs font-semibold tracking-[0.18em] text-[#5f7a6f] uppercase">Before you book</p>
            <h2 className="mt-3 font-serif text-2xl font-semibold tracking-tight text-text-primary">Plan with confidence</h2>
            <ul className="mt-5 space-y-4">
              {[
                { icon: CheckCircle2, text: "Review the full menu above so you know exactly what is included." },
                { icon: Users, text: `This package requires a minimum of ${pkg.minimumGuestCount} guests.` },
                { icon: Clock, text: "Your booking request is confirmed by the catering manager based on availability." },
                { icon: ShieldCheck, text: "Payment is made after the event is marked completed by the manager." },
              ].map((item) => (
                <li key={item.text} className="flex gap-3 text-sm leading-6 text-text-secondary">
                  <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white text-[#12392e] ring-1 ring-[#d7e7df]">
                    <item.icon className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <span className="pt-1">{item.text}</span>
                </li>
              ))}
            </ul>
            <button
              type="button"
              className="mt-7 inline-flex min-h-[48px] w-full items-center justify-center rounded-[10px] bg-[#a8f070] px-6 py-3 text-sm font-bold text-[#12392e] shadow-[0_10px_24px_rgba(17,57,46,0.14)] transition-all duration-200 hover:bg-[#96de5d] sm:w-auto"
            >
              Book This Package
            </button>
          </div>
        </section>
      </Container>
    </main>
  );
}
