"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  CreditCard,
  Package,
  Shield,
  Users,
} from "lucide-react";

import { NoticeBanner, PaymentStatusBadge } from "@/components/dashboard/booking-ui";
import { apiFetch } from "@/lib/api-client";
import {
  BOOKING_STATUS_META,
  formatMoney,
  formatShortDate,
  type BookingStatus,
} from "@/lib/booking-types";

type AdminAnalytics = {
  stats: {
    totalCustomers: number;
    totalManagers: number;
    totalPackages: number;
    activePackages: number;
    totalBookings: number;
    completedEvents: number;
    pendingRequests: number;
    awaitingPaymentBookings: number;
    totalRevenueReceived: number;
    successfulTransactions: number;
  };
  bookingsPerManager: Array<{
    managerId: string;
    managerName: string;
    totalBookings: number;
    pending: number;
    confirmed: number;
    completed: number;
    totalBookingValue: number;
  }>;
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
      managerName?: string;
      packageName: string;
      eventDate: string;
      totalAmount: number;
      paymentStatus: "unpaid" | "pending" | "failed";
    }>;
  };
};

const quickLinks = [
  {
    title: "Manage Customers",
    description: "View users and assign roles across the platform.",
    href: "/dashboard/admin/customers",
  },
  {
    title: "Manage All Bookings",
    description: "Search and filter every booking across all managers.",
    href: "/dashboard/admin/bookings",
  },
  {
    title: "Manage Transactions",
    description: "Monitor Stripe payments and completed unpaid bookings.",
    href: "/dashboard/admin/transactions",
  },
];

export default function AdminOverviewPage() {
  const [data, setData] = useState<AdminAnalytics | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      setError(null);
      try {
        const res = await apiFetch<AdminAnalytics>("/analytics/admin");
        if (!active) return;
        setData(res.data || null);
      } catch (e) {
        if (!active) return;
        setError(e instanceof Error ? e.message : "Failed to load platform analytics.");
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
  const maxMonthly = Math.max(1, ...(data?.monthlyRevenue || []).map((m) => m.revenue));

  const statCards = [
    {
      label: "Registered Customers",
      value: stats ? String(stats.totalCustomers) : "—",
      icon: Users,
      note: "Customer accounts",
    },
    {
      label: "Catering Managers",
      value: stats ? String(stats.totalManagers) : "—",
      icon: Shield,
      note: "Authorized partners",
    },
    {
      label: "Catering Packages",
      value: stats ? String(stats.totalPackages) : "—",
      icon: Package,
      note: `${stats?.activePackages ?? 0} active listings`,
    },
    {
      label: "Total Bookings",
      value: stats ? String(stats.totalBookings) : "—",
      icon: CalendarDays,
      note: `${stats?.pendingRequests ?? 0} pending`,
    },
    {
      label: "Completed Events",
      value: stats ? String(stats.completedEvents) : "—",
      icon: CheckCircle2,
      note: `${stats?.awaitingPaymentBookings ?? 0} awaiting payment`,
    },
    {
      label: "Revenue Received",
      value: stats ? formatMoney(stats.totalRevenueReceived) : "—",
      icon: CreditCard,
      note: `${stats?.successfulTransactions ?? 0} paid transactions`,
    },
  ];

  return (
    <div className="space-y-6">
      <section className="rounded-3xl border border-border-subtle bg-white p-6 shadow-sm sm:p-8">
        <p className="text-xs font-semibold tracking-[0.18em] text-brand-primary/70 uppercase">
          Admin overview
        </p>
        <h2 className="mt-3 font-serif text-2xl font-semibold tracking-tight text-text-primary sm:text-3xl">
          FeastFlow platform analytics &amp; operations
        </h2>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-text-secondary sm:text-base">
          Real-time aggregation across customers, catering managers, bookings, and verified Stripe
          transactions.
        </p>
      </section>

      {error && <NoticeBanner notice={{ type: "error", text: error }} />}

      <section
        aria-label="Platform statistics"
        className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
      >
        {statCards.map((stat) => {
          const Icon = stat.icon;
          return (
            <div
              key={stat.label}
              className="rounded-2xl border border-border-subtle bg-white p-5 shadow-sm"
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-sm font-medium text-text-secondary">{stat.label}</p>
                  {loading ? (
                    <div className="mt-3 h-8 w-24 animate-pulse rounded bg-[#e8eeeb]" />
                  ) : (
                    <p className="mt-3 font-serif text-3xl font-semibold text-text-primary">
                      {stat.value}
                    </p>
                  )}
                </div>
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#edf6f1] text-[#12392e]">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </span>
              </div>
              <p className="mt-4 text-xs text-[#7a8882]">{stat.note}</p>
            </div>
          );
        })}
      </section>

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="rounded-3xl border border-border-subtle bg-white p-6 shadow-sm">
          <h3 className="font-serif text-xl font-semibold text-text-primary">Monthly Revenue</h3>
          {!data?.monthlyRevenue?.length ? (
            <p className="mt-4 text-sm text-text-secondary">No verified revenue recorded yet.</p>
          ) : (
            <div className="mt-4 space-y-3">
              {data.monthlyRevenue.map((item) => {
                const widthPct = Math.max(8, Math.round((item.revenue / maxMonthly) * 100));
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
          {!data?.statusDistribution?.length ? (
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

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="rounded-3xl border border-border-subtle bg-white p-6 shadow-sm">
          <h3 className="font-serif text-xl font-semibold text-text-primary">
            Bookings Per Manager
          </h3>
          {!data?.bookingsPerManager?.length ? (
            <p className="mt-4 text-sm text-text-secondary">No manager bookings yet.</p>
          ) : (
            <div className="mt-4 overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-border-subtle text-xs font-semibold text-[#5f7a6f] uppercase">
                    <th className="py-2 pr-3">Manager</th>
                    <th className="py-2 pr-3">Total</th>
                    <th className="py-2 pr-3">Completed</th>
                    <th className="py-2 text-right">Value</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border-subtle">
                  {data.bookingsPerManager.map((row) => (
                    <tr key={row.managerId}>
                      <td className="py-2.5 pr-3 font-medium text-text-primary">
                        {row.managerName}
                      </td>
                      <td className="py-2.5 pr-3 text-text-secondary">{row.totalBookings}</td>
                      <td className="py-2.5 pr-3 text-text-secondary">{row.completed}</td>
                      <td className="py-2.5 text-right font-serif font-semibold text-[#12392e]">
                        {formatMoney(row.totalBookingValue)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <section className="rounded-3xl border border-border-subtle bg-white p-6 shadow-sm">
          <h3 className="font-serif text-xl font-semibold text-text-primary">
            Most Popular Packages
          </h3>
          {!data?.mostPopularPackages?.length ? (
            <p className="mt-4 text-sm text-text-secondary">No package bookings yet.</p>
          ) : (
            <div className="mt-4 space-y-3">
              {data.mostPopularPackages.map((pkg) => (
                <div
                  key={pkg.packageId}
                  className="flex items-center justify-between gap-3 rounded-2xl border border-border-subtle bg-[#fbfdfb] px-4 py-3 text-sm"
                >
                  <div className="min-w-0">
                    <p className="truncate font-semibold text-text-primary">{pkg.packageName}</p>
                    <p className="text-xs text-text-secondary">{pkg.categoryName}</p>
                  </div>
                  <div className="shrink-0 text-right">
                    <p className="font-semibold text-[#12392e]">{pkg.bookingCount} bookings</p>
                    <p className="text-xs text-text-secondary">
                      {formatMoney(pkg.totalBookingValue)}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      {data?.awaitingPayment?.items?.length ? (
        <section className="rounded-3xl border border-border-subtle bg-white p-6 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border-subtle pb-4">
            <h3 className="font-serif text-xl font-semibold text-text-primary">
              Completed Bookings Awaiting Payment ({data.awaitingPayment.count})
            </h3>
            <Link
              href="/dashboard/admin/transactions"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#12392e] hover:underline"
            >
              View transactions
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[680px] text-left text-sm">
              <thead>
                <tr className="border-b border-border-subtle text-xs font-semibold text-[#5f7a6f] uppercase">
                  <th className="py-2.5 pr-4">Booking</th>
                  <th className="py-2.5 pr-4">Customer</th>
                  <th className="py-2.5 pr-4">Manager</th>
                  <th className="py-2.5 pr-4">Event Date</th>
                  <th className="py-2.5 pr-4">Amount</th>
                  <th className="py-2.5">Payment</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-subtle">
                {data.awaitingPayment.items.slice(0, 5).map((item) => (
                  <tr key={item.id}>
                    <td className="py-3 pr-4">
                      <p className="font-medium text-text-primary">{item.packageName}</p>
                      <p className="font-mono text-xs text-[#6f827a]">{item.bookingNumber}</p>
                    </td>
                    <td className="py-3 pr-4 text-text-secondary">{item.customerName || "—"}</td>
                    <td className="py-3 pr-4 text-text-secondary">{item.managerName || "—"}</td>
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
        </section>
      ) : null}

      <section aria-label="Quick links" className="grid gap-4 lg:grid-cols-3">
        {quickLinks.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className="group rounded-2xl border border-border-subtle bg-white p-5 shadow-sm transition-all hover:-translate-y-0.5 hover:border-[#cfe0d7] hover:shadow-[0_12px_28px_rgba(17,57,46,0.06)]"
          >
            <h3 className="text-base font-semibold text-text-primary">{item.title}</h3>
            <p className="mt-2 text-sm leading-6 text-text-secondary">{item.description}</p>
            <span className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-brand-primary">
              Open
              <ArrowRight
                className="h-4 w-4 transition-transform group-hover:translate-x-0.5"
                aria-hidden="true"
              />
            </span>
          </Link>
        ))}
      </section>
    </div>
  );
}
