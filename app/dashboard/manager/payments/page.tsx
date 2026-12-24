"use client";

import { useCallback, useEffect, useState } from "react";
import { AlertCircle, CheckCircle2, Clock, CreditCard, Search } from "lucide-react";

import {
  NoticeBanner,
  PaymentStatusBadge,
  TransactionDetailsModal,
} from "@/components/dashboard/booking-ui";
import { apiFetch } from "@/lib/api-client";
import {
  formatDateTime,
  formatMoney,
  formatShortDate,
  type PaginationMeta,
  type PaymentRecord,
  type PaymentStatus,
} from "@/lib/booking-types";

type ManagerPaymentSummary = {
  stats: {
    totalRevenueReceived: number;
    successfulTransactions: number;
    pendingPayments: number;
    pendingTransactions: number;
    completedEventsAwaitingPayment: number;
  };
  awaitingPayment: {
    count: number;
    items: Array<{
      id: string;
      bookingNumber: string;
      customerName?: string;
      packageName: string;
      eventDate: string;
      totalAmount: number;
      paymentStatus: "unpaid" | "pending" | "failed";
    }>;
  };
};

export default function ManagerPaymentsPage() {
  const [summary, setSummary] = useState<ManagerPaymentSummary | null>(null);
  const [payments, setPayments] = useState<PaymentRecord[]>([]);
  const [meta, setMeta] = useState<PaginationMeta>({ total: 0, page: 1, limit: 20, totalPages: 1 });
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"" | PaymentStatus>("");
  const [page, setPage] = useState(1);
  const [selectedPayment, setSelectedPayment] = useState<PaymentRecord | null>(null);
  const [notice, setNotice] = useState<{ type: "success" | "error" | "info"; text: string } | null>(
    null,
  );

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      params.set("page", String(page));
      params.set("limit", "20");
      if (statusFilter) params.set("status", statusFilter);
      if (search.trim()) params.set("search", search.trim());

      const [analyticsRes, paymentsRes] = await Promise.all([
        apiFetch<ManagerPaymentSummary>("/analytics/manager"),
        apiFetch<PaymentRecord[]>(`/payments?${params.toString()}`),
      ]);
      setSummary(analyticsRes.data || null);
      setPayments(paymentsRes.data || []);
      if (paymentsRes.meta) setMeta(paymentsRes.meta as PaginationMeta);
    } catch (e) {
      setNotice({
        type: "error",
        text: e instanceof Error ? e.message : "Failed to load payment records.",
      });
    } finally {
      setLoading(false);
    }
  }, [page, search, statusFilter]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const stats = summary?.stats;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-serif text-2xl font-semibold text-text-primary">
          Payment &amp; Revenue Overview
        </h2>
        <p className="mt-1 text-sm text-text-secondary">
          Payment statuses update automatically only after backend Stripe verification. Managers
          cannot mark bookings as Paid manually.
        </p>
      </div>

      <NoticeBanner notice={notice} onDismiss={() => setNotice(null)} />

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-2xl border border-border-subtle bg-white p-5 shadow-sm">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-xs font-medium text-text-secondary">Total Revenue Received</p>
              <p className="mt-2.5 font-serif text-2xl font-semibold text-[#12392e]">
                {stats ? formatMoney(stats.totalRevenueReceived) : "—"}
              </p>
            </div>
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#edf6f1] text-[#12392e]">
              <CreditCard className="h-5 w-5" aria-hidden="true" />
            </span>
          </div>
          <p className="mt-3 text-xs text-[#7a8882]">Verified paid transactions</p>
        </div>

        <div className="rounded-2xl border border-border-subtle bg-white p-5 shadow-sm">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-xs font-medium text-text-secondary">Successful Transactions</p>
              <p className="mt-2.5 font-serif text-2xl font-semibold text-text-primary">
                {stats ? stats.successfulTransactions : "—"}
              </p>
            </div>
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#edf6f1] text-[#12392e]">
              <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
            </span>
          </div>
          <p className="mt-3 text-xs text-[#7a8882]">Settled via Stripe Checkout</p>
        </div>

        <div className="rounded-2xl border border-border-subtle bg-white p-5 shadow-sm">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-xs font-medium text-text-secondary">Pending Payments</p>
              <p className="mt-2.5 font-serif text-2xl font-semibold text-[#8a5a10]">
                {stats ? formatMoney(stats.pendingPayments) : "—"}
              </p>
            </div>
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#fff8ea] text-[#8a5a10]">
              <Clock className="h-5 w-5" aria-hidden="true" />
            </span>
          </div>
          <p className="mt-3 text-xs text-[#7a8882]">
            {stats?.pendingTransactions ?? 0} open checkout session(s)
          </p>
        </div>

        <div className="rounded-2xl border border-border-subtle bg-white p-5 shadow-sm">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-xs font-medium text-text-secondary">Awaiting Customer Payment</p>
              <p className="mt-2.5 font-serif text-2xl font-semibold text-[#9a4d09]">
                {stats ? stats.completedEventsAwaitingPayment : "—"}
              </p>
            </div>
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#fff4e5] text-[#9a4d09]">
              <AlertCircle className="h-5 w-5" aria-hidden="true" />
            </span>
          </div>
          <p className="mt-3 text-xs text-[#7a8882]">Completed events unpaid</p>
        </div>
      </section>

      <section className="rounded-3xl border border-border-subtle bg-white p-5 shadow-sm sm:p-6">
        <h3 className="font-serif text-xl font-semibold text-text-primary">Payment Records</h3>
        <div className="mt-4 flex flex-wrap items-center gap-3 pb-4">
          <div className="relative min-w-[220px] flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6f827a]" />
            <input
              type="search"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search by transaction ID, booking, or customer..."
              className="w-full rounded-xl border border-border-subtle bg-white py-2.5 pl-9 pr-3 text-sm text-text-primary focus:border-[#12392e] focus:outline-none"
            />
          </div>

          <select
            aria-label="Filter transactions by status"
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value as "" | PaymentStatus);
              setPage(1);
            }}
            className="rounded-xl border border-border-subtle bg-white px-3.5 py-2.5 text-sm text-text-primary focus:border-[#12392e] focus:outline-none"
          >
            <option value="">All statuses</option>
            <option value="paid">Paid</option>
            <option value="pending">Pending</option>
            <option value="failed">Failed</option>
            <option value="refunded">Refunded</option>
          </select>
        </div>

        {loading ? (
          <div className="space-y-3">
            {[0, 1, 2].map((i) => (
              <div key={i} className="h-16 animate-pulse rounded-2xl bg-[#f1f5f3]" />
            ))}
          </div>
        ) : payments.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-[#d4e2db] bg-[#fbfdfb] px-6 py-10 text-center text-sm text-text-secondary">
            No payment transactions found.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[780px] text-left text-sm">
              <thead>
                <tr className="border-b border-border-subtle text-xs font-semibold tracking-wider text-[#5f7a6f] uppercase">
                  <th className="py-3 pr-4">Transaction ID</th>
                  <th className="py-3 pr-4">Customer</th>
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
                    <td className="py-3.5 pr-4 font-mono text-xs font-semibold text-text-primary">
                      {payment.transactionId}
                    </td>
                    <td className="py-3.5 pr-4 text-text-primary">{payment.customerName || "—"}</td>
                    <td className="py-3.5 pr-4">
                      <p className="font-medium text-text-primary">
                        {payment.packageName || "Catering Package"}
                      </p>
                      <p className="font-mono text-xs text-[#6f827a]">
                        {payment.bookingNumber || payment.bookingId}
                      </p>
                    </td>
                    <td className="py-3.5 pr-4 font-serif font-semibold text-[#12392e]">
                      {formatMoney(payment.amount, payment.currency)}
                    </td>
                    <td className="py-3.5 pr-4 text-text-secondary">
                      {payment.paymentMethod || payment.provider}
                    </td>
                    <td className="py-3.5 pr-4">
                      <PaymentStatusBadge status={payment.status} />
                    </td>
                    <td className="py-3.5 pr-4 text-xs text-text-secondary">
                      {formatDateTime(payment.verifiedAt || payment.createdAt)}
                    </td>
                    <td className="py-3.5 text-right">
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

        {meta.totalPages > 1 && (
          <div className="mt-5 flex items-center justify-between border-t border-border-subtle pt-4 text-sm">
            <p className="text-text-secondary">
              Page {meta.page} of {meta.totalPages} ({meta.total} transactions)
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

      <section className="rounded-3xl border border-border-subtle bg-white p-5 shadow-sm sm:p-6">
        <h3 className="font-serif text-xl font-semibold text-text-primary">
          Completed Bookings Awaiting Customer Payment
        </h3>
        {!summary?.awaitingPayment?.items?.length ? (
          <p className="mt-3 text-sm text-text-secondary">
            All completed bookings have been paid.
          </p>
        ) : (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead>
                <tr className="border-b border-border-subtle text-xs font-semibold text-[#5f7a6f] uppercase">
                  <th className="py-2.5 pr-4">Booking</th>
                  <th className="py-2.5 pr-4">Customer</th>
                  <th className="py-2.5 pr-4">Event Date</th>
                  <th className="py-2.5 pr-4">Amount</th>
                  <th className="py-2.5">Payment Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-subtle">
                {summary.awaitingPayment.items.map((item) => (
                  <tr key={item.id}>
                    <td className="py-3 pr-4">
                      <p className="font-medium text-text-primary">{item.packageName}</p>
                      <p className="font-mono text-xs text-[#6f827a]">{item.bookingNumber}</p>
                    </td>
                    <td className="py-3 pr-4 text-text-secondary">{item.customerName || "—"}</td>
                    <td className="py-3 pr-4 text-text-secondary">
                      {formatShortDate(item.eventDate)}
                    </td>
                    <td className="py-3 pr-4 font-serif font-semibold text-[#12392e]">
                      {formatMoney(item.totalAmount)}
                    </td>
                    <td className="py-3">
                      <PaymentStatusBadge status={item.paymentStatus} awaitingPayment />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <TransactionDetailsModal payment={selectedPayment} onClose={() => setSelectedPayment(null)} />
    </div>
  );
}
