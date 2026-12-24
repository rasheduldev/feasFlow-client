"use client";

import { useCallback, useEffect, useState } from "react";
import { Check, Eye, Loader2, Search, X } from "lucide-react";

import {
  BookingDetailsModal,
  BookingStatusBadge,
  NoticeBanner,
} from "@/components/dashboard/booking-ui";
import { apiFetch } from "@/lib/api-client";
import {
  formatMoney,
  formatShortDate,
  type BookingRecord,
  type PaginationMeta,
} from "@/lib/booking-types";

export default function ManagerBookingsPage() {
  const [bookings, setBookings] = useState<BookingRecord[]>([]);
  const [meta, setMeta] = useState<PaginationMeta>({ total: 0, page: 1, limit: 15, totalPages: 1 });
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"pending" | "rejected" | "cancelled" | "all">(
    "pending",
  );
  const [page, setPage] = useState(1);

  const [detailsBooking, setDetailsBooking] = useState<BookingRecord | null>(null);
  const [rejectTarget, setRejectTarget] = useState<BookingRecord | null>(null);
  const [rejectReason, setRejectReason] = useState("");
  const [actingId, setActingId] = useState<string | null>(null);
  const [notice, setNotice] = useState<{ type: "success" | "error" | "info"; text: string } | null>(
    null,
  );

  const loadBookings = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      params.set("page", String(page));
      params.set("limit", "15");
      if (statusFilter === "all") {
        params.set("view", "requests");
      } else {
        params.set("status", statusFilter);
      }
      if (search.trim()) params.set("search", search.trim());

      const res = await apiFetch<BookingRecord[]>(`/bookings/manager?${params.toString()}`);
      setBookings(res.data || []);
      if (res.meta) setMeta(res.meta as PaginationMeta);
    } catch (e) {
      setNotice({
        type: "error",
        text: e instanceof Error ? e.message : "Failed to load booking requests.",
      });
    } finally {
      setLoading(false);
    }
  }, [page, search, statusFilter]);

  useEffect(() => {
    void loadBookings();
  }, [loadBookings]);

  async function handleAccept(booking: BookingRecord) {
    setActingId(booking.id);
    setNotice(null);
    try {
      const res = await apiFetch<BookingRecord>(
        `/bookings/${encodeURIComponent(booking.id)}/respond`,
        {
          method: "PATCH",
          body: JSON.stringify({ decision: "accept" }),
        },
      );
      setNotice({
        type: "success",
        text: res.message || "Booking accepted and confirmed.",
      });
      await loadBookings();
    } catch (e) {
      setNotice({
        type: "error",
        text: e instanceof Error ? e.message : "Could not accept booking.",
      });
    } finally {
      setActingId(null);
    }
  }

  async function handleRejectSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!rejectTarget) return;
    setActingId(rejectTarget.id);
    setNotice(null);
    try {
      const res = await apiFetch<BookingRecord>(
        `/bookings/${encodeURIComponent(rejectTarget.id)}/respond`,
        {
          method: "PATCH",
          body: JSON.stringify({ decision: "reject", reason: rejectReason.trim() }),
        },
      );
      setNotice({
        type: "success",
        text: res.message || "Booking request rejected.",
      });
      setRejectTarget(null);
      setRejectReason("");
      await loadBookings();
    } catch (e) {
      setNotice({
        type: "error",
        text: e instanceof Error ? e.message : "Could not reject booking.",
      });
    } finally {
      setActingId(null);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-serif text-2xl font-semibold text-text-primary">Booking Requests</h2>
        <p className="mt-1 text-sm text-text-secondary">
          Review incoming customer requests and accept or reject based on availability. Package
          pricing is fixed and cannot be modified.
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
              placeholder="Search by customer, package, or booking number..."
              className="w-full rounded-xl border border-border-subtle bg-white py-2.5 pl-9 pr-3 text-sm text-text-primary focus:border-[#12392e] focus:outline-none"
            />
          </div>

          <select
            aria-label="Filter booking requests"
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value as "pending" | "rejected" | "cancelled" | "all");
              setPage(1);
            }}
            className="rounded-xl border border-border-subtle bg-white px-3.5 py-2.5 text-sm text-text-primary focus:border-[#12392e] focus:outline-none"
          >
            <option value="pending">Pending Requests</option>
            <option value="all">All Requests (Pending / Rejected / Cancelled)</option>
            <option value="rejected">Rejected</option>
            <option value="cancelled">Cancelled</option>
          </select>
        </div>

        {loading ? (
          <div className="space-y-3">
            {[0, 1, 2].map((i) => (
              <div key={i} className="h-20 animate-pulse rounded-2xl bg-[#f1f5f3]" />
            ))}
          </div>
        ) : bookings.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-[#d4e2db] bg-[#fbfdfb] px-6 py-12 text-center text-sm text-text-secondary">
            No booking requests match the current filter.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[840px] text-left text-sm">
              <thead>
                <tr className="border-b border-border-subtle text-xs font-semibold tracking-wider text-[#5f7a6f] uppercase">
                  <th className="py-3 pr-4">Customer</th>
                  <th className="py-3 pr-4">Package &amp; Event</th>
                  <th className="py-3 pr-4">Date &amp; Location</th>
                  <th className="py-3 pr-4">Guests</th>
                  <th className="py-3 pr-4">Total</th>
                  <th className="py-3 pr-4">Status</th>
                  <th className="py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-subtle">
                {bookings.map((booking) => (
                  <tr key={booking.id} className="hover:bg-[#fafcfb]">
                    <td className="py-4 pr-4">
                      <p className="font-semibold text-text-primary">
                        {booking.customer?.name || "Customer"}
                      </p>
                      <p className="text-xs text-[#6f827a]">{booking.customer?.email || "—"}</p>
                    </td>
                    <td className="py-4 pr-4">
                      <p className="font-medium text-text-primary">
                        {booking.packageSnapshot.name}
                      </p>
                      <p className="text-xs text-[#6f827a]">
                        {booking.eventType} &middot; {booking.bookingNumber}
                      </p>
                    </td>
                    <td className="py-4 pr-4">
                      <p className="text-text-primary">{formatShortDate(booking.eventDate)}</p>
                      <p className="max-w-[200px] truncate text-xs text-text-secondary">
                        {booking.eventLocation}
                      </p>
                    </td>
                    <td className="py-4 pr-4 text-text-primary">{booking.guestCount}</td>
                    <td className="py-4 pr-4 font-serif font-semibold text-[#12392e]">
                      {formatMoney(booking.totalAmount)}
                    </td>
                    <td className="py-4 pr-4">
                      <BookingStatusBadge status={booking.status} />
                    </td>
                    <td className="py-4 text-right">
                      <div className="inline-flex items-center justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => setDetailsBooking(booking)}
                          className="inline-flex items-center gap-1 rounded-lg border border-border-subtle px-3 py-1.5 text-xs font-semibold text-text-primary hover:bg-[#f4f8f6]"
                        >
                          <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                          View
                        </button>
                        {booking.status === "pending" && (
                          <>
                            <button
                              type="button"
                              disabled={actingId === booking.id}
                              onClick={() => void handleAccept(booking)}
                              className="inline-flex items-center gap-1 rounded-lg bg-[#a8f070] px-3 py-1.5 text-xs font-bold text-[#12392e] hover:bg-[#96de5d] disabled:opacity-60"
                            >
                              {actingId === booking.id ? (
                                <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                              ) : (
                                <Check className="h-3.5 w-3.5" aria-hidden="true" />
                              )}
                              Accept
                            </button>
                            <button
                              type="button"
                              disabled={actingId === booking.id}
                              onClick={() => {
                                setRejectTarget(booking);
                                setRejectReason("");
                              }}
                              className="inline-flex items-center gap-1 rounded-lg border border-[#f2cfca] bg-[#fdf2f0] px-3 py-1.5 text-xs font-semibold text-[#9b2c23] hover:bg-[#fbe5e1] disabled:opacity-60"
                            >
                              <X className="h-3.5 w-3.5" aria-hidden="true" />
                              Reject
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {meta.totalPages > 1 && (
          <div className="mt-5 flex items-center justify-between border-t border-border-subtle pt-4 text-sm">
            <p className="text-text-secondary">
              Page {meta.page} of {meta.totalPages} ({meta.total} requests)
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

      {rejectTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0f241d]/50 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-label="Reject booking request"
        >
          <form
            onSubmit={handleRejectSubmit}
            className="w-full max-w-md rounded-3xl border border-border-subtle bg-white p-6 shadow-2xl"
          >
            <h3 className="font-serif text-xl font-semibold text-text-primary">
              Reject Booking Request
            </h3>
            <p className="mt-1.5 text-sm text-text-secondary">
              Optionally provide a reason for rejecting{" "}
              <span className="font-semibold text-text-primary">{rejectTarget.bookingNumber}</span>.
            </p>
            <textarea
              rows={3}
              maxLength={500}
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
              placeholder="e.g., Unavailable on the requested date..."
              className="mt-4 w-full rounded-xl border border-border-subtle bg-white px-3 py-2.5 text-sm text-text-primary focus:border-[#12392e] focus:outline-none"
            />
            <div className="mt-5 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setRejectTarget(null)}
                className="rounded-xl border border-border-subtle px-4 py-2 text-sm font-semibold text-text-secondary hover:bg-[#f4f8f6]"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={actingId === rejectTarget.id}
                className="inline-flex items-center gap-2 rounded-xl bg-[#9b2c23] px-4 py-2 text-sm font-semibold text-white hover:bg-[#7f221a] disabled:opacity-60"
              >
                {actingId === rejectTarget.id && (
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                )}
                Confirm Reject
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
