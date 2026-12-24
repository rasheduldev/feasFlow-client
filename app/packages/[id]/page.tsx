"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import {
  ArrowLeft,
  CalendarDays,
  CheckCircle2,
  ChefHat,
  Clock,
  ImageIcon,
  Loader2,
  Phone,
  ShieldCheck,
  Users,
  UtensilsCrossed,
  X,
} from "lucide-react";

import { apiFetch, publicApiFetch } from "@/lib/api-client";
import { useSession } from "@/lib/auth-client";
import type { BookingRecord } from "@/lib/booking-types";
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
  const router = useRouter();
  const { data: session } = useSession();
  const id = typeof params?.id === "string" ? params.id : Array.isArray(params?.id) ? params.id[0] : "";

  const [pkg, setPkg] = useState<PackageDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeImage, setActiveImage] = useState(0);

  const [bookingOpen, setBookingOpen] = useState(false);
  const [roleNotice, setRoleNotice] = useState<string | null>(null);
  const [eventDate, setEventDate] = useState("");
  const [eventLocation, setEventLocation] = useState("");
  const [guestCount, setGuestCount] = useState<number>(1);
  const [eventType, setEventType] = useState("");
  const [specialInstructions, setSpecialInstructions] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const sessionRole = (session?.user as { role?: string } | undefined)?.role;
  const todayIso = useMemo(() => new Date().toISOString().slice(0, 10), []);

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
    if (pkg) {
      setGuestCount(Math.max(1, pkg.minimumGuestCount || 1));
      setEventType(pkg.categoryName || "");
    }
  }, [pkg]);

  function openBookingModal() {
    setRoleNotice(null);
    setFormError(null);
    if (!session?.user) {
      router.push(`/login?callbackUrl=${encodeURIComponent(`/packages/${id}`)}`);
      return;
    }
    if (sessionRole && sessionRole !== "customer") {
      setRoleNotice("Only customer accounts can submit booking requests. Please sign in with a customer account.");
      return;
    }
    setBookingOpen(true);
  }

  async function handleBookingSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!pkg) return;
    setFormError(null);

    if (!eventDate) {
      setFormError("Please select an event date.");
      return;
    }
    if (eventDate < todayIso) {
      setFormError("Event date cannot be in the past.");
      return;
    }
    if (eventLocation.trim().length < 3) {
      setFormError("Please enter a valid event location (at least 3 characters).");
      return;
    }
    if (!Number.isInteger(guestCount) || guestCount < pkg.minimumGuestCount) {
      setFormError(`This package requires at least ${pkg.minimumGuestCount} guests.`);
      return;
    }

    setSubmitting(true);
    try {
      const res = await apiFetch<BookingRecord>("/bookings", {
        method: "POST",
        body: JSON.stringify({
          packageId: pkg.id,
          eventDate,
          eventLocation: eventLocation.trim(),
          guestCount,
          eventType: eventType.trim() || pkg.categoryName,
          specialInstructions: specialInstructions.trim(),
        }),
      });
      const createdId = res.data?.id;
      setBookingOpen(false);
      router.push(createdId ? `/dashboard/customer/bookings/${createdId}` : "/dashboard/customer/bookings");
    } catch (err) {
      setFormError(err instanceof Error ? err.message : "Could not submit booking request.");
    } finally {
      setSubmitting(false);
    }
  }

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
                onClick={openBookingModal}
                className="mt-6 inline-flex min-h-[48px] w-full items-center justify-center rounded-[10px] bg-[#a8f070] px-6 py-3 text-sm font-bold text-[#12392e] shadow-[0_10px_24px_rgba(17,57,46,0.14)] transition-all duration-200 hover:bg-[#96de5d]"
              >
                Book This Package
              </button>
              {roleNotice && (
                <p className="mt-3 rounded-xl border border-[#f2dfb8] bg-[#fff8ea] px-3.5 py-2.5 text-xs font-medium text-[#8a5a10]">
                  {roleNotice}
                </p>
              )}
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
              onClick={openBookingModal}
              className="mt-7 inline-flex min-h-[48px] w-full items-center justify-center rounded-[10px] bg-[#a8f070] px-6 py-3 text-sm font-bold text-[#12392e] shadow-[0_10px_24px_rgba(17,57,46,0.14)] transition-all duration-200 hover:bg-[#96de5d] sm:w-auto"
            >
              Book This Package
            </button>
          </div>
        </section>
      </Container>

      {bookingOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0f241d]/55 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-label="Submit booking request"
        >
          <div className="max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-3xl border border-border-subtle bg-white p-6 shadow-2xl sm:p-7">
            <div className="flex items-start justify-between gap-4 border-b border-border-subtle pb-4">
              <div>
                <p className="text-xs font-semibold tracking-[0.16em] text-[#5f7a6f] uppercase">
                  Booking Request
                </p>
                <h2 className="mt-1 font-serif text-2xl font-semibold text-text-primary">
                  {pkg.name}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setBookingOpen(false)}
                className="rounded-lg p-1.5 text-text-secondary hover:bg-[#f4f8f6]"
                aria-label="Close booking form"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <form onSubmit={handleBookingSubmit} className="mt-5 space-y-4">
              {formError && (
                <div className="rounded-xl border border-[#f2cfca] bg-[#fdf2f0] px-4 py-3 text-sm text-[#9b2c23]">
                  {formError}
                </div>
              )}

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="booking-date" className="block text-sm font-medium text-text-primary">
                    Event Date
                  </label>
                  <div className="relative mt-1.5">
                    <CalendarDays className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6f827a]" />
                    <input
                      id="booking-date"
                      type="date"
                      min={todayIso}
                      required
                      value={eventDate}
                      onChange={(e) => setEventDate(e.target.value)}
                      className="w-full rounded-xl border border-border-subtle bg-white py-2.5 pl-9 pr-3 text-sm text-text-primary focus:border-[#12392e] focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="booking-guests" className="block text-sm font-medium text-text-primary">
                    Guest Count (min {pkg.minimumGuestCount})
                  </label>
                  <input
                    id="booking-guests"
                    type="number"
                    min={pkg.minimumGuestCount}
                    step={1}
                    required
                    value={guestCount}
                    onChange={(e) => setGuestCount(Math.max(0, Number.parseInt(e.target.value || "0", 10)))}
                    className="mt-1.5 w-full rounded-xl border border-border-subtle bg-white px-3 py-2.5 text-sm text-text-primary focus:border-[#12392e] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="booking-type" className="block text-sm font-medium text-text-primary">
                  Event Type
                </label>
                <input
                  id="booking-type"
                  type="text"
                  maxLength={80}
                  value={eventType}
                  onChange={(e) => setEventType(e.target.value)}
                  placeholder="e.g., Wedding Reception, Corporate Dinner"
                  className="mt-1.5 w-full rounded-xl border border-border-subtle bg-white px-3 py-2.5 text-sm text-text-primary focus:border-[#12392e] focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="booking-location" className="block text-sm font-medium text-text-primary">
                  Event Location / Venue
                </label>
                <input
                  id="booking-location"
                  type="text"
                  required
                  minLength={3}
                  maxLength={300}
                  value={eventLocation}
                  onChange={(e) => setEventLocation(e.target.value)}
                  placeholder="Full venue name and address"
                  className="mt-1.5 w-full rounded-xl border border-border-subtle bg-white px-3 py-2.5 text-sm text-text-primary focus:border-[#12392e] focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="booking-notes" className="block text-sm font-medium text-text-primary">
                  Special Instructions (optional)
                </label>
                <textarea
                  id="booking-notes"
                  rows={3}
                  maxLength={2000}
                  value={specialInstructions}
                  onChange={(e) => setSpecialInstructions(e.target.value)}
                  placeholder="Dietary notes, serving schedule, or setup details..."
                  className="mt-1.5 w-full rounded-xl border border-border-subtle bg-white px-3 py-2.5 text-sm text-text-primary focus:border-[#12392e] focus:outline-none"
                />
              </div>

              <div className="rounded-2xl border border-[#d7e7df] bg-[#f4f8f6] p-4">
                <div className="flex items-center justify-between text-sm text-text-secondary">
                  <span>
                    {formatMoney(pkg.pricePerPerson)} &times; {guestCount || 0} guests
                  </span>
                  <span className="font-serif text-xl font-semibold text-[#12392e]">
                    {formatMoney((pkg.pricePerPerson || 0) * (guestCount || 0))}
                  </span>
                </div>
                <p className="mt-1.5 text-xs text-[#5f7a6f]">
                  Calculated from the package&apos;s fixed per-person rate. Payment is only required after your event is completed.
                </p>
              </div>

              <div className="flex flex-wrap justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setBookingOpen(false)}
                  className="rounded-xl border border-border-subtle px-4 py-2.5 text-sm font-semibold text-text-secondary hover:bg-[#f4f8f6]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#a8f070] px-5 py-2.5 text-sm font-bold text-[#12392e] shadow-sm transition-colors hover:bg-[#96de5d] disabled:opacity-60"
                >
                  {submitting && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
                  {submitting ? "Submitting..." : "Submit Booking Request"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </main>
  );
}
