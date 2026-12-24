"use client";

import { useCallback, useEffect, useState } from "react";
import { ArrowRight, Eye, Loader2, Search } from "lucide-react";

import {
  BookingDetailsModal,
  BookingStatusBadge,
  NoticeBanner,
  PaymentStatusBadge,
} from "@/components/dashboard/booking-ui";
import { apiFetch } from "@/lib/api-client";
import {
  BOOKING_STATUS_META,
  formatMoney,
  formatShortDate,
  nextProgressStep,
  type BookingRecord,
  type BookingStatus,
  type PaginationMeta,
} from "@/lib/booking-types";

export default function ManagerEventsPage() {
  const [events, setEvents] = useState<BookingRecord[]>([]);
  const [meta, setMeta] = useState<PaginationMeta>({ total: 0, page: 1, limit: 15, totalPages: 1 });
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<
    "all" | "confirmed" | "preparation" | "in_progress" | "completed"
  >("all");
  const [page, setPage] = useState(1);

  const [detailsBooking, setDetailsBooking] = useState<BookingRecord | null>(null);
  const [confirmComplete, setConfirmComplete] = useState<BookingRecord | null>(null);
  const [advancingId, setAdvancingId] = useState<string | null>(null);
  const [notice, setNotice] = useState<{ type: "success" | "error" | "info"; text: string } | null>(
    null,
  );

  const loadEvents = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      params.set("page", String(page));
      params.set("limit", "15");
      if (statusFilter === "all") {
        params.set("view", "events");
      } else {
        params.set("status", statusFilter);
      }
      if (search.trim()) params.set("search", search.trim());

      const res = await apiFetch<BookingRecord[]>(`/bookings/manager?${params.toString()}`);
      setEvents(res.data || []);
      if (res.meta) setMeta(res.meta as PaginationMeta);
    } catch (e) {
      setNotice({
        type: "error",
        text: e instanceof Error ? e.message : "Failed to load confirmed events.",
      });
    } finally {
      setLoading(false);
    }
  }, [page, search, statusFilter]);

  useEffect(() => {
    void loadEvents();
  }, [loadEvents]);

  async function advanceEvent(booking: BookingRecord) {
    setAdvancingId(booking.id);
    setNotice(null);
    try {
      const res = await apiFetch<BookingRecord>(
        `/bookings/${encodeURIComponent(booking.id)}/progress`,
        { method: "PATCH" },
      );
      setNotice({
        type: "success",
        text: res.message || "Event progress updated.",
      });
      setConfirmComplete(null);
      await loadEvents();
    } catch (e) {
      setNotice({
        type: "error",
        text: e instanceof Error ? e.message : "Could not advance event status.",
      });
    } finally {
      setAdvancingId(null);
    }
  }

  function handleAdvanceClick(booking: BookingRecord) {
    const next = nextProgressStep(booking.status);
    if (!next) return;
    if (next === "completed") {
      setConfirmComplete(booking);
      return;
    }
    void advanceEvent(booking);
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-serif text-2xl font-semibold text-text-primary">Confirmed Events</h2>
        <p className="mt-1 text-sm text-text-secondary">
          Update event progress from Confirmed &rarr; Preparation &rarr; In Progress &rarr;
          Completed. Marking an event Completed unlocks customer Stripe payment.
        </p>
      </div>

      <NoticeBanner notice={notice} onDismiss={() => setNotice(null)} />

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
              placeholder="Search by customer, package, or venue..."
              className="w-full rounded-xl border border-border-subtle bg-white py-2.5 pl-9 pr-3 text-sm text-text-primary focus:border-[#12392e] focus:outline-none"
            />
          </div>

          <select
            aria-label="Filter confirmed events"
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(
                e.target.value as "all" | "confirmed" | "preparation" | "in_progress" | "completed",
              );
              setPage(1);
            }}
            className="rounded-xl border border-border-subtle bg-white px-3.5 py-2.5 text-sm text-text-primary focus:border-[#12392e] focus:outline-none"
          >
            <option value="all">All Confirmed &amp; Completed</option>
            <option value="confirmed">Confirmed</option>
            <option value="preparation">Preparation</option>
            <option value="in_progress">In Progress</option>
            <option value="completed">Completed</option>
          </select>
        </div>

        {loading ? (
          <div className="space-y-3">
            {[0, 1, 2].map((i) => (
              <div key={i} className="h-20 animate-pulse rounded-2xl bg-[#f1f5f3]" />
            ))}
          </div>
        ) : events.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-[#d4e2db] bg-[#fbfdfb] px-6 py-12 text-center text-sm text-text-secondary">
            No confirmed events found.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[860px] text-left text-sm">
              <thead>
                <tr className="border-b border-border-subtle text-xs font-semibold tracking-wider text-[#5f7a6f] uppercase">
                  <th className="py-3 pr-4">Event &amp; Package</th>
                  <th className="py-3 pr-4">Customer</th>
                  <th className="py-3 pr-4">Date &amp; Venue</th>
                  <th className="py-3 pr-4">Total</th>
                  <th className="py-3 pr-4">Progress</th>
                  <th className="py-3 pr-4">Payment</th>
                  <th className="py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-subtle">
                {events.map((booking) => {
                  const next = nextProgressStep(booking.status);
                  const nextLabel = next ? BOOKING_STATUS_META[next].label : null;
                  return (
                    <tr key={booking.id} className="hover:bg-[#fafcfb]">
                      <td className="py-4 pr-4">
                        <p className="font-semibold text-text-primary">
                          {booking.packageSnapshot.name}
                        </p>
                        <p className="text-xs text-[#6f827a]">
                          {booking.bookingNumber} &middot; {booking.guestCount} guests
                        </p>
                      </td>
                      <td className="py-4 pr-4">
                        <p className="font-medium text-text-primary">
                          {booking.customer?.name || "Customer"}
                        </p>
                        <p className="text-xs text-[#6f827a]">{booking.customer?.phone || "—"}</p>
                      </td>
                      <td className="py-4 pr-4">
                        <p className="text-text-primary">{formatShortDate(booking.eventDate)}</p>
                        <p className="max-w-[200px] truncate text-xs text-text-secondary">
                          {booking.eventLocation}
                        </p>
                      </td>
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
                          <button
                            type="button"
                            onClick={() => setDetailsBooking(booking)}
                            className="inline-flex items-center gap-1 rounded-lg border border-border-subtle px-3 py-1.5 text-xs font-semibold text-text-primary hover:bg-[#f4f8f6]"
                          >
                            <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                            Details
                          </button>
                          {nextLabel && (
                            <button
                              type="button"
                              disabled={advancingId === booking.id}
                              onClick={() => handleAdvanceClick(booking)}
                              className="inline-flex items-center gap-1 rounded-lg bg-[#a8f070] px-3 py-1.5 text-xs font-bold text-[#12392e] hover:bg-[#96de5d] disabled:opacity-60"
                            >
                              {advancingId === booking.id ? (
                                <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                              ) : (
                                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                              )}
                              Mark {nextLabel}
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {meta.totalPages > 1 && (
          <div className="mt-5 flex items-center justify-between border-t border-border-subtle pt-4 text-sm">
            <p className="text-text-secondary">
              Page {meta.page} of {meta.totalPages} ({meta.total} events)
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
      </section>

      <BookingDetailsModal booking={detailsBooking} onClose={() => setDetailsBooking(null)} />

      {confirmComplete && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0f241d]/50 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-label="Mark event as completed"
        >
          <div className="w-full max-w-md rounded-3xl border border-border-subtle bg-white p-6 shadow-2xl">
            <h3 className="font-serif text-xl font-semibold text-text-primary">
              Mark Event as Completed?
            </h3>
            <p className="mt-2 text-sm text-text-secondary">
              Confirming completion for{" "}
              <span className="font-semibold text-text-primary">
                {confirmComplete.bookingNumber}
              </span>{" "}
              will enable the customer to pay{" "}
              <span className="font-semibold text-[#12392e]">
                {formatMoney(confirmComplete.totalAmount)}
              </span>{" "}
              via Stripe Checkout.
            </p>
            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setConfirmComplete(null)}
                className="rounded-xl border border-border-subtle px-4 py-2 text-sm font-semibold text-text-secondary hover:bg-[#f4f8f6]"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={advancingId === confirmComplete.id}
                onClick={() => void advanceEvent(confirmComplete)}
                className="inline-flex items-center gap-2 rounded-xl bg-[#a8f070] px-4 py-2 text-sm font-bold text-[#12392e] hover:bg-[#96de5d] disabled:opacity-60"
              >
                {advancingId === confirmComplete.id && (
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                )}
                Yes, Mark Completed
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
