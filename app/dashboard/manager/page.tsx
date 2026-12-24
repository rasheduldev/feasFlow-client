"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  AlertCircle,
  ArrowRight,
  CalendarCheck,
  CalendarDays,
  CheckCircle2,
  CreditCard,
  Package,
} from "lucide-react";

import { NoticeBanner, PaymentStatusBadge } from "@/components/dashboard/booking-ui";
import { apiFetch } from "@/lib/api-client";
import {
  BOOKING_STATUS_META,
  formatMoney,
  formatShortDate,
  type BookingStatus,
} from "@/lib/booking-types";

type ManagerAnalytics = {
  stats: {
    totalPackages: number;
    activePackages: number;
    totalBookingRequests: number;
    pendingRequests: number;
    confirmedBookings: number;
    completedEvents: number;
    totalRevenueReceived: number;
    successfulTransactions: number;
    pendingPayments: number;
    pendingTransactions: number;
    completedEventsAwaitingPayment: number;
  };
  monthlyRevenue: Array<{ month: string; revenue: number; transactions: number }>;
  statusDistribution: Array<{ status: BookingStatus; count: number; totalAmount: number }>;
  mostPopularPackages: Array<{
    packageId: string;
    packageName: string;
    categoryName: string;
    bookingCount: number;
    totalBookingValue: number;
  }>;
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

export default function ManagerOverviewPage() {
  const [data, setData] = useState<ManagerAnalytics | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      setError(null);
      try {
        const res = await apiFetch<ManagerAnalytics>("/analytics/manager");
        if (!active) return;
        setData(res.data || null);
      } catch (e) {
        if (!active) return;
        setError(e instanceof Error ? e.message : "Failed to load manager overview.");
      } finally {
        if (active) setLoading(false);
      }
    }
    void load();
    return () => {
      active = false;
    };
  }, []);

  const stats = data?.stats;
  const maxRevenue = Math.max(1, ...(data?.monthlyRevenue || []).map((m) => m.revenue));

  const cards = [
    {
      label: "Total Catering Packages",
      value: stats ? String(stats.totalPackages) : "—",
      note: `${stats?.activePackages ?? 0} active`,
      icon: Package,
    },
    {
      label: "Total Booking Requests",
      value: stats ? String(stats.totalBookingRequests) : "—",
      note: `${stats?.pendingRequests ?? 0} pending review`,
      icon: CalendarDays,
    },
    {
      label: "Confirmed Bookings",
      value: stats ? String(stats.confirmedBookings) : "—",
      note: "Accepted & active events",
      icon: CalendarCheck,
    },
    {
      label: "Completed Events",
      value: stats ? String(stats.completedEvents) : "—",
      note: "Delivered services",
      icon: CheckCircle2,
    },
    {
      label: "Total Revenue",
      value: stats ? formatMoney(stats.totalRevenueReceived) : "—",
      note: `${stats?.successfulTransactions ?? 0} successful transactions`,
      icon: CreditCard,
    },
    {
      label: "Awaiting Payment",
      value: stats ? String(stats.completedEventsAwaitingPayment) : "—",
      note: "Completed events unpaid",
      icon: AlertCircle,
    },
  ];

  return (
    <div className="space-y-6">
      <section className="rounded-3xl border border-border-subtle bg-white p-6 shadow-sm sm:p-8">
        <p className="text-xs font-semibold tracking-[0.18em] text-brand-primary/70 uppercase">
          Catering Manager Overview
        </p>
        <h2 className="mt-2 font-serif text-2xl font-semibold tracking-tight text-text-primary sm:text-3xl">
          Operations, events &amp; revenue
        </h2>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-text-secondary">
          Review incoming booking requests, advance confirmed event progress, and monitor
          verified Stripe payments.
        </p>
      </section>

      {error && <NoticeBanner notice={{ type: "error", text: error }} />}

      <section aria-label="Manager statistics" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.label}
              className="rounded-2xl border border-border-subtle bg-white p-5 shadow-sm"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-xs font-medium text-text-secondary">{card.label}</p>
                  {loading ? (
                    <div className="mt-3 h-8 w-24 animate-pulse rounded bg-[#e8eeeb]" />
                  ) : (
                    <p className="mt-2.5 font-serif text-2xl font-semibold text-text-primary sm:text-3xl">
                      {card.value}
                    </p>
                  )}
                </div>
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#edf6f1] text-[#12392e]">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </span>
              </div>
              <p className="mt-3 text-xs text-[#7a8882]">{card.note}</p>
            </div>
          );
        })}
      </section>

      <section className="rounded-3xl border border-border-subtle bg-white p-6 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border-subtle pb-4">
          <div>
            <h3 className="font-serif text-xl font-semibold text-text-primary">
              Payment &amp; Revenue Overview
            </h3>
            <p className="mt-0.5 text-sm text-text-secondary">
              Verified Stripe revenue vs. successful transaction count.
            </p>
          </div>
          <Link
            href="/dashboard/manager/payments"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#12392e] hover:underline"
          >
            View all payments
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        <div className="mt-5 grid gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-border-subtle bg-[#fbfdfb] p-4">
            <p className="text-xs font-medium text-text-secondary">Total Revenue Received</p>
            <p className="mt-2 font-serif text-2xl font-semibold text-[#12392e]">
              {stats ? formatMoney(stats.totalRevenueReceived) : "—"}
            </p>
          </div>
          <div className="rounded-2xl border border-border-subtle bg-[#fbfdfb] p-4">
            <p className="text-xs font-medium text-text-secondary">Successful Transactions</p>
            <p className="mt-2 font-serif text-2xl font-semibold text-text-primary">
              {stats ? stats.successfulTransactions : "—"}
            </p>
          </div>
          <div className="rounded-2xl border border-border-subtle bg-[#fbfdfb] p-4">
            <p className="text-xs font-medium text-text-secondary">Pending Checkout Amount</p>
            <p className="mt-2 font-serif text-2xl font-semibold text-[#8a5a10]">
              {stats ? formatMoney(stats.pendingPayments) : "—"}
            </p>
          </div>
        </div>
      </section>

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="rounded-3xl border border-border-subtle bg-white p-6 shadow-sm">
          <h3 className="font-serif text-xl font-semibold text-text-primary">Monthly Revenue</h3>
          {loading ? (
            <div className="mt-4 h-40 animate-pulse rounded-2xl bg-[#f1f5f3]" />
          ) : !data?.monthlyRevenue?.length ? (
            <p className="mt-4 text-sm text-text-secondary">No verified revenue recorded yet.</p>
          ) : (
            <div className="mt-4 space-y-3">
              {data.monthlyRevenue.map((item) => {
                const widthPct = Math.max(8, Math.round((item.revenue / maxRevenue) * 100));
                return (
                  <div key={item.month} className="space-y-1">
                    <div className="flex justify-between text-xs">
                      <span className="font-semibold text-text-primary">{item.month}</span>
                      <span className="text-text-secondary">
                        {formatMoney(item.revenue)} ({item.transactions} txn)
                      </span>
                    </div>
                    <div className="h-2.5 overflow-hidden rounded-full bg-[#eef3f0]">
                      <div
                        className="h-full rounded-full bg-[#12392e]"
                        style={{ width: `${widthPct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        <section className="rounded-3xl border border-border-subtle bg-white p-6 shadow-sm">
          <h3 className="font-serif text-xl font-semibold text-text-primary">
            Booking Status Distribution
          </h3>
          {loading ? (
            <div className="mt-4 h-40 animate-pulse rounded-2xl bg-[#f1f5f3]" />
          ) : !data?.statusDistribution?.length ? (
            <p className="mt-4 text-sm text-text-secondary">No bookings yet.</p>
          ) : (
            <div className="mt-4 grid gap-2.5 sm:grid-cols-2">
              {data.statusDistribution.map((entry) => {
                const label = BOOKING_STATUS_META[entry.status]?.label || entry.status;
                return (
                  <div
                    key={entry.status}
                    className="flex items-center justify-between rounded-2xl border border-border-subtle bg-[#fbfdfb] px-4 py-3 text-sm"
                  >
                    <div>
                      <p className="font-semibold text-text-primary">{label}</p>
                      <p className="text-xs text-text-secondary">{formatMoney(entry.totalAmount)}</p>
                    </div>
                    <span className="font-serif text-xl font-semibold text-[#12392e]">
                      {entry.count}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>

      <section className="rounded-3xl border border-border-subtle bg-white p-6 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border-subtle pb-4">
          <div>
            <h3 className="font-serif text-xl font-semibold text-text-primary">
              Completed Events Awaiting Payment
            </h3>
            <p className="mt-0.5 text-sm text-text-secondary">
              Customers can pay these completed bookings via Stripe Checkout.
            </p>
          </div>
          <Link
            href="/dashboard/manager/events"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#12392e] hover:underline"
          >
            Manage events
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        {!data?.awaitingPayment?.items?.length ? (
          <p className="mt-4 text-sm text-text-secondary">
            No completed bookings are awaiting payment right now.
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
                  <th className="py-2.5">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-subtle">
                {data.awaitingPayment.items.map((item) => (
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
    </div>
  );
}
