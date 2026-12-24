"use client";

import { useCallback, useEffect, useState } from "react";
import { Eye, Search } from "lucide-react";

import {
  BookingDetailsModal,
  BookingStatusBadge,
  NoticeBanner,
  PaymentStatusBadge,
} from "@/components/dashboard/booking-ui";
import { apiFetch } from "@/lib/api-client";
import {
  formatMoney,
  formatShortDate,
  type BookingPaymentStatus,
  type BookingRecord,
  type BookingStatus,
  type PaginationMeta,
} from "@/lib/booking-types";

type ManagerOption = { id: string; name: string };

export default function AdminBookingsPage() {
  const [bookings, setBookings] = useState<BookingRecord[]>([]);
  const [managers, setManagers] = useState<ManagerOption[]>([]);
  const [meta, setMeta] = useState<PaginationMeta>({ total: 0, page: 1, limit: 20, totalPages: 1 });
  const [loading, setLoading] = useState(true);

  const [customerSearch, setCustomerSearch] = useState("");
  const [managerId, setManagerId] = useState("");
  const [statusFilter, setStatusFilter] = useState<"" | BookingStatus>("");
  const [paymentFilter, setPaymentFilter] = useState<"" | BookingPaymentStatus | "awaiting_payment">(
    "",
  );
  const [eventDate, setEventDate] = useState("");
  const [page, setPage] = useState(1);

  const [detailsBooking, setDetailsBooking] = useState<BookingRecord | null>(null);
  const [notice, setNotice] = useState<{ type: "success" | "error" | "info"; text: string } | null>(
    null,
  );

  useEffect(() => {
    apiFetch<ManagerOption[]>("/users?role=manager")
      .then((res) => setManagers(res.data || []))
      .catch(() => {});
  }, []);

  const loadBookings = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      params.set("page", String(page));
      params.set("limit", "20");
      if (customerSearch.trim()) params.set("customerName", customerSearch.trim());
      if (managerId) params.set("managerId", managerId);
      if (statusFilter) params.set("status", statusFilter);
      if (paymentFilter) params.set("paymentStatus", paymentFilter);
      if (eventDate) params.set("eventDate", eventDate);

      const res = await apiFetch<BookingRecord[]>(`/bookings?${params.toString()}`);
      setBookings(res.data || []);
      if (res.meta) setMeta(res.meta as PaginationMeta);
    } catch (e) {
      setNotice({
        type: "error",
        text: e instanceof Error ? e.message : "Failed to load platform bookings.",
      });
    } finally {
      setLoading(false);
    }
  }, [customerSearch, eventDate, managerId, page, paymentFilter, statusFilter]);

  useEffect(() => {
    void loadBookings();
  }, [loadBookings]);

  function clearFilters() {
    setCustomerSearch("");
    setManagerId("");
    setStatusFilter("");
    setPaymentFilter("");
    setEventDate("");
    setPage(1);
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-serif text-2xl font-semibold text-text-primary">
          Manage All Bookings
        </h2>
        <p className="mt-1 text-sm text-text-secondary">
          Search by customer name and filter across managers, event dates, booking status, and
          payment status.
        </p>
      </div>

      <NoticeBanner notice={notice} onDismiss={() => setNotice(null)} />

      <section className="rounded-3xl border border-border-subtle bg-white p-5 shadow-sm sm:p-6">
        <div className="grid gap-3 pb-5 sm:grid-cols-2 lg:grid-cols-6">
          <div className="relative lg:col-span-2">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6f827a]" />
            <input
              type="search"
              value={customerSearch}
              onChange={(e) => {
                setCustomerSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search by customer name..."
              className="w-full rounded-xl border border-border-subtle bg-white py-2.5 pl-9 pr-3 text-sm text-text-primary focus:border-[#12392e] focus:outline-none"
            />
          </div>

          <select
            aria-label="Filter by manager"
            value={managerId}
            onChange={(e) => {
              setManagerId(e.target.value);
              setPage(1);
            }}
            className="rounded-xl border border-border-subtle bg-white px-3 py-2.5 text-sm text-text-primary focus:border-[#12392e] focus:outline-none"
          >
            <option value="">All managers</option>
            {managers.map((m) => (
              <option key={m.id} value={m.id}>
                {m.name}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by booking status"
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value as "" | BookingStatus);
              setPage(1);
            }}
            className="rounded-xl border border-border-subtle bg-white px-3 py-2.5 text-sm text-text-primary focus:border-[#12392e] focus:outline-none"
          >
            <option value="">All booking statuses</option>
            <option value="pending">Pending</option>
            <option value="confirmed">Confirmed</option>
            <option value="preparation">Preparation</option>
            <option value="in_progress">In Progress</option>
            <option value="completed">Completed</option>
            <option value="rejected">Rejected</option>
            <option value="cancelled">Cancelled</option>
          </select>

          <select
            aria-label="Filter by payment status"
            value={paymentFilter}
            onChange={(e) => {
              setPaymentFilter(
                e.target.value as "" | BookingPaymentStatus | "awaiting_payment",
              );
              setPage(1);
            }}
            className="rounded-xl border border-border-subtle bg-white px-3 py-2.5 text-sm text-text-primary focus:border-[#12392e] focus:outline-none"
          >
            <option value="">All payment statuses</option>
            <option value="awaiting_payment">Awaiting Payment</option>
            <option value="paid">Paid</option>
            <option value="pending">Pending</option>
            <option value="unpaid">Unpaid</option>
            <option value="failed">Failed</option>
            <option value="refunded">Refunded</option>
          </select>

          <div className="flex gap-2">
            <input
              type="date"
              aria-label="Filter by event date"
              value={eventDate}
              onChange={(e) => {
                setEventDate(e.target.value);
                setPage(1);
              }}
              className="w-full rounded-xl border border-border-subtle bg-white px-3 py-2.5 text-sm text-text-primary focus:border-[#12392e] focus:outline-none"
            />
            {(customerSearch || managerId || statusFilter || paymentFilter || eventDate) && (
              <button
                type="button"
                onClick={clearFilters}
                className="shrink-0 rounded-xl border border-border-subtle px-3 py-2 text-xs font-semibold text-text-secondary hover:bg-[#f4f8f6]"
              >
                Clear
              </button>
            )}
          </div>
        </div>

        {loading ? (
          <div className="space-y-3">
            {[0, 1, 2, 3].map((i) => (
              <div key={i} className="h-16 animate-pulse rounded-2xl bg-[#f1f5f3]" />
            ))}
          </div>
        ) : bookings.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-[#d4e2db] bg-[#fbfdfb] px-6 py-12 text-center text-sm text-text-secondary">
            No bookings match the selected filters.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[900px] text-left text-sm">
              <thead>
                <tr className="border-b border-border-subtle text-xs font-semibold tracking-wider text-[#5f7a6f] uppercase">
                  <th className="py-3 pr-4">Booking</th>
                  <th className="py-3 pr-4">Customer</th>
                  <th className="py-3 pr-4">Manager</th>
                  <th className="py-3 pr-4">Event Date</th>
                  <th className="py-3 pr-4">Total</th>
                  <th className="py-3 pr-4">Booking Status</th>
                  <th className="py-3 pr-4">Payment Status</th>
                  <th className="py-3 text-right">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-subtle">
                {bookings.map((booking) => (
                  <tr key={booking.id} className="hover:bg-[#fafcfb]">
                    <td className="py-3.5 pr-4">
                      <p className="font-semibold text-text-primary">
                        {booking.packageSnapshot.name}
                      </p>
                      <p className="font-mono text-xs text-[#6f827a]">
                        {booking.bookingNumber} &middot; {booking.guestCount} guests
                      </p>
                    </td>
                    <td className="py-3.5 pr-4">
                      <p className="font-medium text-text-primary">
                        {booking.customer?.name || "—"}
                      </p>
                      <p className="text-xs text-[#6f827a]">{booking.customer?.email || "—"}</p>
                    </td>
                    <td className="py-3.5 pr-4 text-text-secondary">
                      {booking.manager?.name || "—"}
                    </td>
                    <td className="py-3.5 pr-4 text-text-secondary">
                      {formatShortDate(booking.eventDate)}
                    </td>
                    <td className="py-3.5 pr-4 font-serif font-semibold text-[#12392e]">
                      {formatMoney(booking.totalAmount)}
                    </td>
                    <td className="py-3.5 pr-4">
                      <BookingStatusBadge status={booking.status} />
                    </td>
                    <td className="py-3.5 pr-4">
                      <PaymentStatusBadge
                        status={booking.paymentStatus}
                        awaitingPayment={booking.awaitingPayment}
                      />
                    </td>
                    <td className="py-3.5 text-right">
                      <button
                        type="button"
                        onClick={() => setDetailsBooking(booking)}
                        className="inline-flex items-center gap-1 rounded-lg border border-border-subtle px-3 py-1.5 text-xs font-semibold text-text-primary hover:bg-[#f4f8f6]"
                      >
                        <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                        View
                      </button>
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
      </section>

      <BookingDetailsModal booking={detailsBooking} onClose={() => setDetailsBooking(null)} />
    </div>
  );
}
