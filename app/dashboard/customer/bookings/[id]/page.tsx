"use client";

import Link from "next/link";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  ArrowLeft,
  CalendarDays,
  CreditCard,
  Loader2,
  MapPin,
  ShieldCheck,
  Users,
  UtensilsCrossed,
  XCircle,
} from "lucide-react";

import {
  BookingStatusBadge,
  EventProgressTracker,
  NoticeBanner,
  PaymentStatusBadge,
} from "@/components/dashboard/booking-ui";
import { apiFetch } from "@/lib/api-client";
import {
  formatDateTime,
  formatMoney,
  formatShortDate,
  type BookingRecord,
  type PaymentRecord,
} from "@/lib/booking-types";

export default function CustomerBookingDetailsPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const searchParams = useSearchParams();
  const id = typeof params?.id === "string" ? params.id : Array.isArray(params?.id) ? params.id[0] : "";

  const [booking, setBooking] = useState<BookingRecord | null>(null);
  const [payments, setPayments] = useState<PaymentRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [verifying, setVerifying] = useState(false);
  const [paying, setPaying] = useState(false);
  const [cancelOpen, setCancelOpen] = useState(false);
  const [cancelling, setCancelling] = useState(false);
  const [notice, setNotice] = useState<{ type: "success" | "error" | "info"; text: string } | null>(
    null,
  );
  const handledStripeReturn = useRef(false);

  const loadData = useCallback(async () => {
    if (!id) return;
    setLoading(true);
    try {
      const [bookingRes, paymentsRes] = await Promise.all([
        apiFetch<BookingRecord>(`/bookings/${encodeURIComponent(id)}`),
        apiFetch<PaymentRecord[]>(`/payments?bookingId=${encodeURIComponent(id)}`),
      ]);
      setBooking(bookingRes.data || null);
      setPayments(paymentsRes.data || []);
    } catch (e) {
      setNotice({
        type: "error",
        text: e instanceof Error ? e.message : "Failed to load booking details.",
      });
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  useEffect(() => {
    const paymentParam = searchParams.get("payment");
    const sessionId = searchParams.get("session_id");
    if (!paymentParam || !sessionId || handledStripeReturn.current) return;
    handledStripeReturn.current = true;

    async function handleReturn() {
      if (paymentParam === "success") {
        setVerifying(true);
        try {
          const res = await apiFetch<{
            settled: boolean;
            alreadySettled?: boolean;
          }>(`/payments/verify?session_id=${encodeURIComponent(sessionId!)}`);
          setNotice({
            type: res.data?.settled ? "success" : "info",
            text:
              res.message ||
              (res.data?.settled
                ? "Payment verified successfully! Your booking is now marked as Paid."
                : "Payment is still awaiting confirmation from Stripe."),
          });
          await loadData();
        } catch (e) {
          setNotice({
            type: "error",
            text: e instanceof Error ? e.message : "Could not verify Stripe payment.",
          });
        } finally {
          setVerifying(false);
          router.replace(`/dashboard/customer/bookings/${encodeURIComponent(id)}`);
        }
      } else if (paymentParam === "cancelled") {
        try {
          await apiFetch("/payments/cancel", {
            method: "POST",
            body: JSON.stringify({ sessionId }),
          });
        } catch {
          // Best-effort cancellation sync.
        }
        setNotice({
          type: "info",
          text: "Stripe Checkout was cancelled. You can retry your payment anytime.",
        });
        await loadData();
        router.replace(`/dashboard/customer/bookings/${encodeURIComponent(id)}`);
      }
    }

    void handleReturn();
  }, [id, loadData, router, searchParams]);

  async function handleStartPayment() {
    if (!booking) return;
    setPaying(true);
    setNotice(null);
    try {
      const res = await apiFetch<{ checkoutUrl: string }>("/payments/checkout", {
        method: "POST",
        body: JSON.stringify({ bookingId: booking.id }),
      });
      const checkoutUrl = res.data?.checkoutUrl;
      if (!checkoutUrl) throw new Error("Stripe Checkout URL was not returned.");
      window.location.href = checkoutUrl;
    } catch (e) {
      setNotice({
        type: "error",
        text: e instanceof Error ? e.message : "Could not start Stripe Checkout.",
      });
      setPaying(false);
    }
  }

  async function handleCancelBooking() {
    if (!booking) return;
    setCancelling(true);
    try {
      const res = await apiFetch<BookingRecord>(
        `/bookings/${encodeURIComponent(booking.id)}/cancel`,
        { method: "PATCH" },
      );
      setBooking(res.data || booking);
      setCancelOpen(false);
      setNotice({ type: "success", text: res.message || "Booking request cancelled." });
    } catch (e) {
      setNotice({
        type: "error",
        text: e instanceof Error ? e.message : "Could not cancel this booking.",
      });
    } finally {
      setCancelling(false);
    }
  }

  if (loading && !booking) {
    return (
      <div className="space-y-4">
        <div className="h-6 w-40 animate-pulse rounded bg-[#e8eeeb]" />
        <div className="h-44 animate-pulse rounded-3xl bg-[#e8eeeb]" />
        <div className="h-64 animate-pulse rounded-3xl bg-[#e8eeeb]" />
      </div>
    );
  }

  if (!booking) {
    return (
      <div className="space-y-4">
        <Link
          href="/dashboard/customer/bookings"
          className="inline-flex items-center gap-2 text-sm font-semibold text-[#12392e] hover:underline"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to My Bookings
        </Link>
        <NoticeBanner
          notice={notice || { type: "error", text: "Booking could not be found." }}
        />
      </div>
    );
  }

  const canPay =
    booking.status === "completed" &&
    booking.paymentStatus !== "paid" &&
    booking.paymentStatus !== "refunded";

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <Link
          href="/dashboard/customer/bookings"
          className="inline-flex items-center gap-2 text-sm font-semibold text-[#12392e] hover:underline"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to My Bookings
        </Link>
        <div className="flex flex-wrap items-center gap-2">
          <BookingStatusBadge status={booking.status} />
          <PaymentStatusBadge
            status={booking.paymentStatus}
            awaitingPayment={booking.awaitingPayment}
          />
        </div>
      </div>

      {verifying && (
        <div className="flex items-center gap-3 rounded-2xl border border-[#cfe3fa] bg-[#eff6ff] px-4 py-3 text-sm font-medium text-[#1e4d8c]">
          <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
          Verifying your Stripe payment on the server...
        </div>
      )}

      <NoticeBanner notice={notice} onDismiss={() => setNotice(null)} />

      <section className="rounded-3xl border border-border-subtle bg-white p-6 shadow-sm sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-6">
          <div>
            <p className="font-mono text-xs font-semibold tracking-wider text-[#5f7a6f] uppercase">
              {booking.bookingNumber}
            </p>
            <h2 className="mt-1 font-serif text-2xl font-semibold text-text-primary sm:text-3xl">
              {booking.packageSnapshot.name}
            </h2>
            <p className="mt-1 text-sm text-text-secondary">
              {booking.eventType} &middot; Provided by{" "}
              <span className="font-medium text-text-primary">
                {booking.manager?.name || "Catering Partner"}
              </span>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {booking.status === "pending" && (
              <button
                type="button"
                onClick={() => setCancelOpen(true)}
                className="inline-flex items-center gap-2 rounded-xl border border-[#f2cfca] bg-[#fdf2f0] px-4 py-2.5 text-sm font-semibold text-[#9b2c23] hover:bg-[#fbe5e1]"
              >
                <XCircle className="h-4 w-4" aria-hidden="true" />
                Cancel Request
              </button>
            )}
            {canPay && (
              <button
                type="button"
                disabled={paying || verifying}
                onClick={() => void handleStartPayment()}
                className="inline-flex items-center gap-2 rounded-xl bg-[#a8f070] px-5 py-2.5 text-sm font-bold text-[#12392e] shadow-sm transition-colors hover:bg-[#96de5d] disabled:opacity-60"
              >
                {paying ? (
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                ) : (
                  <CreditCard className="h-4 w-4" aria-hidden="true" />
                )}
                {paying ? "Redirecting to Stripe..." : `Pay ${formatMoney(booking.totalAmount)}`}
              </button>
            )}
          </div>
        </div>

        <div className="mt-6">
          <p className="mb-3 text-xs font-semibold tracking-wider text-[#5f7a6f] uppercase">
            Event Progress
          </p>
          <EventProgressTracker status={booking.status} />
        </div>

        {booking.rejectionReason && (
          <div className="mt-5 rounded-2xl border border-[#f2cfca] bg-[#fdf2f0] p-4 text-sm text-[#9b2c23]">
            <p className="text-xs font-semibold uppercase">Rejection Reason</p>
            <p className="mt-1">{booking.rejectionReason}</p>
          </div>
        )}
      </section>

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="rounded-3xl border border-border-subtle bg-white p-6 shadow-sm">
          <h3 className="font-serif text-xl font-semibold text-text-primary">Event Details</h3>
          <dl className="mt-4 space-y-3 text-sm">
            <div className="flex items-start gap-3">
              <CalendarDays className="mt-0.5 h-4 w-4 text-[#5f7a6f]" aria-hidden="true" />
              <div>
                <dt className="text-xs text-[#6f827a]">Event Date</dt>
                <dd className="font-medium text-text-primary">{formatShortDate(booking.eventDate)}</dd>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <MapPin className="mt-0.5 h-4 w-4 text-[#5f7a6f]" aria-hidden="true" />
              <div>
                <dt className="text-xs text-[#6f827a]">Location</dt>
                <dd className="font-medium text-text-primary">{booking.eventLocation}</dd>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Users className="mt-0.5 h-4 w-4 text-[#5f7a6f]" aria-hidden="true" />
              <div>
                <dt className="text-xs text-[#6f827a]">Guest Count</dt>
                <dd className="font-medium text-text-primary">{booking.guestCount} guests</dd>
              </div>
            </div>
            {booking.specialInstructions && (
              <div className="rounded-2xl border border-border-subtle bg-[#fbfdfb] p-3.5">
                <dt className="text-xs font-semibold text-[#5f7a6f] uppercase">
                  Special Instructions
                </dt>
                <dd className="mt-1 whitespace-pre-line text-text-secondary">
                  {booking.specialInstructions}
                </dd>
              </div>
            )}
          </dl>
        </section>

        <section className="rounded-3xl border border-border-subtle bg-white p-6 shadow-sm">
          <h3 className="font-serif text-xl font-semibold text-text-primary">Pricing &amp; Payment</h3>
          <dl className="mt-4 space-y-2.5 text-sm">
            <div className="flex justify-between">
              <dt className="text-text-secondary">Price per person</dt>
              <dd className="font-medium text-text-primary">
                {formatMoney(booking.packageSnapshot.pricePerPerson)}
              </dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-text-secondary">Number of guests</dt>
              <dd className="font-medium text-text-primary">{booking.guestCount}</dd>
            </div>
            <div className="flex justify-between border-t border-border-subtle pt-2.5">
              <dt className="font-semibold text-text-primary">Total Booking Amount</dt>
              <dd className="font-serif text-2xl font-semibold text-[#12392e]">
                {formatMoney(booking.totalAmount)}
              </dd>
            </div>
          </dl>

          <div className="mt-4 flex items-start gap-2.5 rounded-2xl bg-[#f4f8f6] p-3.5 text-xs text-[#44685a]">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <span>
              {booking.status === "completed"
                ? booking.paymentStatus === "paid"
                  ? "This booking has been paid in full via Stripe."
                  : "Your event is completed. You can now pay the full amount securely with Stripe Checkout."
                : "Under FeastFlow's pay-after-service model, payment unlocks only after the catering manager marks the event as Completed."}
            </span>
          </div>
        </section>
      </div>

      <section className="rounded-3xl border border-border-subtle bg-white p-6 shadow-sm">
        <div className="flex items-center gap-2">
          <UtensilsCrossed className="h-5 w-5 text-[#12392e]" aria-hidden="true" />
          <h3 className="font-serif text-xl font-semibold text-text-primary">
            Included Menu Items ({booking.packageSnapshot.menuItems.length})
          </h3>
        </div>
        {booking.packageSnapshot.menuItems.length === 0 ? (
          <p className="mt-3 text-sm text-text-secondary">No menu items listed.</p>
        ) : (
          <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {booking.packageSnapshot.menuItems.map((item, idx) => (
              <div
                key={`${item.name}-${idx}`}
                className="rounded-2xl border border-border-subtle bg-[#fbfdfb] p-4"
              >
                <div className="flex items-start justify-between gap-2">
                  <p className="font-semibold text-text-primary">{item.name}</p>
                  {item.foodCategory && (
                    <span className="rounded-full bg-[#edf6f1] px-2.5 py-0.5 text-[11px] font-semibold text-[#12392e]">
                      {item.foodCategory}
                    </span>
                  )}
                </div>
                {item.description && (
                  <p className="mt-1.5 text-xs leading-5 text-text-secondary">{item.description}</p>
                )}
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="rounded-3xl border border-border-subtle bg-white p-6 shadow-sm">
        <h3 className="font-serif text-xl font-semibold text-text-primary">
          Payment Transactions for This Booking
        </h3>
        {payments.length === 0 ? (
          <p className="mt-3 text-sm text-text-secondary">No payment attempts yet.</p>
        ) : (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[600px] text-left text-sm">
              <thead>
                <tr className="border-b border-border-subtle text-xs font-semibold text-[#5f7a6f] uppercase">
                  <th className="py-2.5 pr-4">Transaction ID</th>
                  <th className="py-2.5 pr-4">Amount</th>
                  <th className="py-2.5 pr-4">Method</th>
                  <th className="py-2.5 pr-4">Status</th>
                  <th className="py-2.5">Updated</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-subtle">
                {payments.map((p) => (
                  <tr key={p.id}>
                    <td className="py-3 pr-4 font-mono text-xs font-semibold text-text-primary">
                      {p.transactionId}
                    </td>
                    <td className="py-3 pr-4 font-serif font-semibold text-[#12392e]">
                      {formatMoney(p.amount, p.currency)}
                    </td>
                    <td className="py-3 pr-4 text-text-secondary">{p.paymentMethod || p.provider}</td>
                    <td className="py-3 pr-4">
                      <PaymentStatusBadge status={p.status} />
                    </td>
                    <td className="py-3 text-xs text-text-secondary">
                      {formatDateTime(p.verifiedAt || p.updatedAt || p.createdAt)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {cancelOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0f241d]/50 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-label="Confirm booking cancellation"
        >
          <div className="w-full max-w-md rounded-3xl border border-border-subtle bg-white p-6 shadow-2xl">
            <h3 className="font-serif text-xl font-semibold text-text-primary">
              Cancel Booking Request?
            </h3>
            <p className="mt-2 text-sm text-text-secondary">
              Are you sure you want to cancel booking{" "}
              <span className="font-semibold text-text-primary">{booking.bookingNumber}</span>?
            </p>
            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setCancelOpen(false)}
                className="rounded-xl border border-border-subtle px-4 py-2 text-sm font-semibold text-text-secondary hover:bg-[#f4f8f6]"
              >
                Keep Booking
              </button>
              <button
                type="button"
                disabled={cancelling}
                onClick={() => void handleCancelBooking()}
                className="inline-flex items-center gap-2 rounded-xl bg-[#9b2c23] px-4 py-2 text-sm font-semibold text-white hover:bg-[#7f221a] disabled:opacity-60"
              >
                {cancelling && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
                Yes, Cancel Request
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
