"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import {
  CreditCard,
  Eye,
  Loader2,
  Receipt,
  Search,
  XCircle,
} from "lucide-react";

import {
  BookingStatusBadge,
  NoticeBanner,
  PaymentStatusBadge,
  TransactionDetailsModal,
} from "@/components/dashboard/booking-ui";
import { apiFetch } from "@/lib/api-client";
import {
  formatDateTime,
  formatMoney,
  formatShortDate,
  type BookingRecord,
  type BookingStatus,
  type PaginationMeta,
  type PaymentRecord,
} from "@/lib/booking-types";
import { cn } from "@/lib/utils";

const STATUS_OPTIONS: Array<{ value: "" | BookingStatus; label: string }> = [
  { value: "", label: "All statuses" },
  { value: "pending", label: "Pending" },
  { value: "confirmed", label: "Confirmed" },
  { value: "preparation", label: "Preparation" },
  { value: "in_progress", label: "In Progress" },
  { value: "completed", label: "Completed" },
  { value: "rejected", label: "Rejected" },
  { value: "cancelled", label: "Cancelled" },
];

export default function CustomerBookingsPage() {
  const [activeTab, setActiveTab] = useState<"bookings" | "payments">("bookings");
  const [bookings, setBookings] = useState<BookingRecord[]>([]);
  const [meta, setMeta] = useState<PaginationMeta>({ total: 0, page: 1, limit: 10, totalPages: 1 });
  const [payments, setPayments] = useState<PaymentRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [paymentsLoading, setPaymentsLoading] = useState(false);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"" | BookingStatus>("");
  const [page, setPage] = useState(1);

  const [notice, setNotice] = useState<{ type: "success" | "error" | "info"; text: string } | null>(
    null,
  );
  const [cancelTarget, setCancelTarget] = useState<BookingRecord | null>(null);
  const [cancelling, setCancelling] = useState(false);
  const [payingId, setPayingId] = useState<string | null>(null);
  const [selectedPayment, setSelectedPayment] = useState<PaymentRecord | null>(null);

  const loadBookings = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      params.set("page", String(page));
      params.set("limit", "10");
      if (search.trim()) params.set("search", search.trim());
      if (statusFilter) params.set("status", statusFilter);
      const res = await apiFetch<BookingRecord[]>(`/bookings/mine?${params.toString()}`);
      setBookings(res.data || []);
      if (res.meta) setMeta(res.meta as PaginationMeta);
    } catch (e) {
      setNotice({
        type: "error",
        text: e instanceof Error ? e.message : "Failed to load your bookings.",
      });
    } finally {
      setLoading(false);
    }
  }, [page, search, statusFilter]);

  const loadPayments = useCallback(async () => {
    setPaymentsLoading(true);
    try {
      const res = await apiFetch<PaymentRecord[]>("/payments?limit=50");
      setPayments(res.data || []);
    } catch (e) {
      setNotice({
        type: "error",
        text: e instanceof Error ? e.message : "Failed to load payment history.",
      });
    } finally {
      setPaymentsLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadBookings();
  }, [loadBookings]);

  useEffect(() => {
    void loadPayments();
  }, [loadPayments]);

  async function handleConfirmCancel() {
    if (!cancelTarget) return;
    setCancelling(true);
    try {
      const res = await apiFetch<BookingRecord>(
        `/bookings/${encodeURIComponent(cancelTarget.id)}/cancel`,
        { method: "PATCH" },
      );
      setNotice({
        type: "success",
        text: res.message || "Booking request cancelled.",
      });
      setCancelTarget(null);
      await loadBookings();
    } catch (e) {
      setNotice({
        type: "error",
        text: e instanceof Error ? e.message : "Could not cancel this booking.",
      });
    } finally {
      setCancelling(false);
    }
  }

  async function handlePayNow(booking: BookingRecord) {
    setPayingId(booking.id);
    setNotice(null);
    try {
      const res = await apiFetch<{ checkoutUrl: string }>("/payments/checkout", {
        method: "POST",
        body: JSON.stringify({ bookingId: booking.id }),
      });
      const url = res.data?.checkoutUrl;
      if (!url) throw new Error("Stripe Checkout URL was not returned.");
      window.location.href = url;
    } catch (e) {
      setNotice({
        type: "error",
        text: e instanceof Error ? e.message : "Could not start Stripe Checkout.",
      });
      setPayingId(null);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-serif text-2xl font-semibold text-text-primary">
            My Bookings &amp; Payments
          </h2>
          <p className="mt-1 text-sm text-text-secondary">
            Track booking status, cancel pending requests, and pay for completed events.
          </p>
        </div>

        <div className="inline-flex rounded-xl border border-border-subtle bg-white p-1 shadow-xs">
          <button
            type="button"
            onClick={() => setActiveTab("bookings")}
            className={cn(
              "rounded-lg px-4 py-2 text-sm font-semibold transition-colors",
              activeTab === "bookings"
                ? "bg-[#12392e] text-white"
                : "text-text-secondary hover:text-text-primary",
            )}
          >
            My Bookings ({meta.total})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("payments")}
            className={cn(
              "rounded-lg px-4 py-2 text-sm font-semibold transition-colors",
              activeTab === "payments"
                ? "bg-[#12392e] text-white"
                : "text-text-secondary hover:text-text-primary",
            )}
          >
            Payment History ({payments.length})
          </button>
        </div>
      </div>

      <NoticeBanner notice={notice} onDismiss={() => setNotice(null)} />

      {activeTab === "bookings" ? (
        <section className="rounded-3xl border border-border-subtle bg-white p-5 shadow-sm sm:p-6">
          <div className="flex flex-wrap items-center gap-3 pb-5">
            <div className="relative min-w-[220px] flex-1">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6f827a]" />
              <input
                type="search"
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                placeholder="Search by package, booking number, or venue..."
                className="w-full rounded-xl border border-border-subtle bg-white py-2.5 pl-9 pr-3 text-sm text-text-primary focus:border-[#12392e] focus:outline-none"
              />
            </div>

            <select
              aria-label="Filter by booking status"
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value as "" | BookingStatus);
                setPage(1);
              }}
              className="rounded-xl border border-border-subtle bg-white px-3.5 py-2.5 text-sm text-text-primary focus:border-[#12392e] focus:outline-none"
            >
              {STATUS_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          {loading ? (
            <div className="space-y-3">
              {[0, 1, 2, 3].map((i) => (
                <div key={i} className="h-20 animate-pulse rounded-2xl bg-[#f1f5f3]" />
              ))}
            </div>
          ) : bookings.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-[#d4e2db] bg-[#fbfdfb] px-6 py-12 text-center">
              <p className="text-base font-semibold text-text-primary">No bookings found</p>
              <p className="mt-1 text-sm text-text-secondary">
                Try clearing your filters or explore catering packages to book your next event.
              </p>
              <Link
                href="/packages"
                className="mt-4 inline-flex items-center rounded-xl bg-[#a8f070] px-4 py-2 text-sm font-bold text-[#12392e] hover:bg-[#96de5d]"
              >
                Explore Packages
              </Link>
            </div>
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="w-full min-w-[780px] text-left text-sm">
                  <thead>
                    <tr className="border-b border-border-subtle text-xs font-semibold tracking-wider text-[#5f7a6f] uppercase">
                      <th className="py-3 pr-4">Package</th>
                      <th className="py-3 pr-4">Event Date</th>
                      <th className="py-3 pr-4">Guests</th>
                      <th className="py-3 pr-4">Total</th>
                      <th className="py-3 pr-4">Booking Status</th>
                      <th className="py-3 pr-4">Payment</th>
                      <th className="py-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border-subtle">
                    {bookings.map((booking) => (
                      <tr key={booking.id} className="hover:bg-[#fafcfb]">
                        <td className="py-4 pr-4">
                          <p className="font-semibold text-text-primary">
                            {booking.packageSnapshot.name}
                          </p>
                          <p className="mt-0.5 font-mono text-xs text-[#6f827a]">
                            {booking.bookingNumber}
                          </p>
                        </td>
                        <td className="py-4 pr-4 text-text-secondary">
                          {formatShortDate(booking.eventDate)}
                        </td>
                        <td className="py-4 pr-4 text-text-primary">{booking.guestCount}</td>
                        <td className="py-4 pr-4 font-serif font-semibold text-[#12392e]">
                          {formatMoney(booking.totalAmount)}
                        </td>
                        <td className="py-4 pr-4">
                          <BookingStatusBadge status={booking.status} />
                        </td>
                        <td className="py-4 pr-4">
                          <PaymentStatusBadge
                            status={booking.paymentStatus}
                            awaitingPayment={booking.awaitingPayment}
                          />
                        </td>
                        <td className="py-4 text-right">
                          <div className="inline-flex items-center justify-end gap-2">
                            <Link
                              href={`/dashboard/customer/bookings/${booking.id}`}
                              className="inline-flex items-center gap-1 rounded-lg border border-border-subtle px-3 py-1.5 text-xs font-semibold text-text-primary hover:bg-[#f4f8f6]"
                            >
                              <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                              Details
                            </Link>
                            {booking.status === "pending" && (
                              <button
                                type="button"
                                onClick={() => setCancelTarget(booking)}
                                className="inline-flex items-center gap-1 rounded-lg border border-[#f2cfca] bg-[#fdf2f0] px-3 py-1.5 text-xs font-semibold text-[#9b2c23] hover:bg-[#fbe5e1]"
                              >
                                <XCircle className="h-3.5 w-3.5" aria-hidden="true" />
                                Cancel
                              </button>
                            )}
                            {booking.awaitingPayment && (
                              <button
                                type="button"
                                disabled={payingId === booking.id}
                                onClick={() => void handlePayNow(booking)}
                                className="inline-flex items-center gap-1 rounded-lg bg-[#a8f070] px-3 py-1.5 text-xs font-bold text-[#12392e] hover:bg-[#96de5d] disabled:opacity-60"
                              >
                                {payingId === booking.id ? (
                                  <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                                ) : (
                                  <CreditCard className="h-3.5 w-3.5" aria-hidden="true" />
                                )}
                                Pay Now
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {meta.totalPages > 1 && (
                <div className="mt-5 flex items-center justify-between border-t border-border-subtle pt-4 text-sm">
                  <p className="text-text-secondary">
                    Page {meta.page} of {meta.totalPages} ({meta.total} bookings)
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
        </section>
      ) : (
        <section className="rounded-3xl border border-border-subtle bg-white p-5 shadow-sm sm:p-6">
          <div className="mb-4 flex items-center gap-2">
            <Receipt className="h-5 w-5 text-[#12392e]" aria-hidden="true" />
            <h3 className="font-serif text-xl font-semibold text-text-primary">Payment History</h3>
          </div>

          {paymentsLoading ? (
            <div className="space-y-3">
              {[0, 1, 2].map((i) => (
                <div key={i} className="h-16 animate-pulse rounded-2xl bg-[#f1f5f3]" />
              ))}
            </div>
          ) : payments.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-[#d4e2db] bg-[#fbfdfb] px-6 py-12 text-center text-sm text-text-secondary">
              No payment transactions recorded yet. Payments become available after your event is
              marked Completed.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[720px] text-left text-sm">
                <thead>
                  <tr className="border-b border-border-subtle text-xs font-semibold tracking-wider text-[#5f7a6f] uppercase">
                    <th className="py-3 pr-4">Transaction ID</th>
                    <th className="py-3 pr-4">Booking</th>
                    <th className="py-3 pr-4">Amount</th>
                    <th className="py-3 pr-4">Method</th>
                    <th className="py-3 pr-4">Status</th>
                    <th className="py-3 pr-4">Date</th>
                    <th className="py-3 text-right">Details</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border-subtle">
                  {payments.map((payment) => (
                    <tr key={payment.id} className="hover:bg-[#fafcfb]">
                      <td className="py-4 pr-4 font-mono text-xs font-semibold text-text-primary">
                        {payment.transactionId}
                      </td>
                      <td className="py-4 pr-4">
                        <p className="font-medium text-text-primary">
                          {payment.packageName || "Catering Package"}
                        </p>
                        <p className="font-mono text-xs text-[#6f827a]">
                          {payment.bookingNumber || payment.bookingId}
                        </p>
                      </td>
                      <td className="py-4 pr-4 font-serif font-semibold text-[#12392e]">
                        {formatMoney(payment.amount, payment.currency)}
                      </td>
                      <td className="py-4 pr-4 text-text-secondary">
                        {payment.paymentMethod || payment.provider}
                      </td>
                      <td className="py-4 pr-4">
                        <PaymentStatusBadge status={payment.status} />
                      </td>
                      <td className="py-4 pr-4 text-xs text-text-secondary">
                        {formatDateTime(payment.verifiedAt || payment.createdAt)}
                      </td>
                      <td className="py-4 text-right">
                        <button
                          type="button"
                          onClick={() => setSelectedPayment(payment)}
                          className="rounded-lg border border-border-subtle px-3 py-1.5 text-xs font-semibold text-text-primary hover:bg-[#f4f8f6]"
                        >
                          View
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}

      {cancelTarget && (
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
              Are you sure you want to cancel{" "}
              <span className="font-semibold text-text-primary">
                {cancelTarget.packageSnapshot.name}
              </span>{" "}
              ({cancelTarget.bookingNumber})? This action cannot be undone.
            </p>
            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setCancelTarget(null)}
                className="rounded-xl border border-border-subtle px-4 py-2 text-sm font-semibold text-text-secondary hover:bg-[#f4f8f6]"
              >
                Keep Booking
              </button>
              <button
                type="button"
                disabled={cancelling}
                onClick={() => void handleConfirmCancel()}
                className="inline-flex items-center gap-2 rounded-xl bg-[#9b2c23] px-4 py-2 text-sm font-semibold text-white hover:bg-[#7f221a] disabled:opacity-60"
              >
                {cancelling && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
                Yes, Cancel Request
              </button>
            </div>
          </div>
        </div>
      )}

      <TransactionDetailsModal payment={selectedPayment} onClose={() => setSelectedPayment(null)} />
    </div>
  );
}
