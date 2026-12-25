"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  ArrowRight,
  CalendarCheck,
  CalendarDays,
  CheckCircle2,
  Clock,
  CreditCard,
  Package,
} from "lucide-react";

import {
  BookingStatusBadge,
  NoticeBanner,
  PaymentStatusBadge,
} from "@/components/dashboard/booking-ui";
import { apiFetch } from "@/lib/api-client";
import {
  formatMoney,
  formatShortDate,
  type BookingRecord,
} from "@/lib/booking-types";

type CustomerStats = {
  totalBookings: number;
  pendingRequests: number;
  confirmedBookings: number;
  completedEvents: number;
  totalAmountPaid: number;
  successfulTransactions: number;
};

export default function CustomerOverviewPage() {
  const [stats, setStats] = useState<CustomerStats | null>(null);
  const [recentBookings, setRecentBookings] = useState<BookingRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      setError(null);
      try {
        const [analyticsRes, bookingsRes] = await Promise.all([
          apiFetch<{ stats: CustomerStats }>("/analytics/customer"),
          apiFetch<BookingRecord[]>("/bookings/mine?limit=5"),
        ]);
        if (!active) return;
        setStats(analyticsRes.data?.stats || null);
        setRecentBookings(bookingsRes.data || []);
      } catch (e) {
        if (!active) return;
        setError(e instanceof Error ? e.message : "Failed to load dashboard overview.");
      } finally {
        if (active) setLoading(false);
      }
    }
    void load();
    return () => {
      active = false;
    };
  }, []);

  const statCards = [
    {
      label: "Total Bookings",
      value: stats ? String(stats.totalBookings) : "—",
      icon: CalendarDays,
      note: "All submitted requests",
    },
    {
      label: "Pending Requests",
      value: stats ? String(stats.pendingRequests) : "—",
      icon: Clock,
      note: "Awaiting manager review",
    },
    {
      label: "Confirmed Bookings",
      value: stats ? String(stats.confirmedBookings) : "—",
      icon: CalendarCheck,
      note: "Accepted & scheduled events",
    },
    {
      label: "Completed Events",
      value: stats ? String(stats.completedEvents) : "—",
      icon: CheckCircle2,
      note: "Delivered catering events",
    },
    {
      label: "Total Amount Paid",
      value: stats ? formatMoney(stats.totalAmountPaid) : "—",
      icon: CreditCard,
      note: `${stats?.successfulTransactions ?? 0} verified payment${stats?.successfulTransactions === 1 ? "" : "s"}`,
    },
  ];

  return (
    <div className="space-y-6">
      <section className="rounded-3xl border border-border-subtle bg-white p-6 shadow-sm sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs font-semibold tracking-[0.18em] text-brand-primary/70 uppercase">
              Customer Overview
            </p>
            <h2 className="mt-2 font-serif text-2xl font-semibold tracking-tight text-text-primary sm:text-3xl">
              Manage your catering events &amp; payments
            </h2>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-text-secondary">
              Track booking requests, follow event preparation progress, and complete payments once
              your catering service is delivered.
            </p>
          </div>
          <Link
            href="/packages"
            className="inline-flex items-center gap-2 rounded-xl bg-[#a8f070] px-4 py-2.5 text-sm font-bold text-[#12392e] shadow-sm transition-colors hover:bg-[#96de5d]"
          >
            <Package className="h-4 w-4" aria-hidden="true" />
            Explore Packages
          </Link>
        </div>
      </section>

      {error && <NoticeBanner notice={{ type: "error", text: error }} />}

      <section
        aria-label="Customer statistics"
        className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-5"
      >
        {statCards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.label}
              className="min-w-0 rounded-2xl border border-border-subtle bg-white p-5 shadow-sm"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-medium text-text-secondary">{card.label}</p>
                  {loading ? (
                    <div className="mt-3 h-8 w-20 animate-pulse rounded bg-[#e8eeeb]" />
                  ) : (
                    <p className="mt-2.5 break-words font-serif text-2xl font-semibold tabular-nums text-text-primary">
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
            <h3 className="font-serif text-xl font-semibold text-text-primary">Recent Bookings</h3>
            <p className="mt-0.5 text-sm text-text-secondary">
              Your latest catering requests and their current status.
            </p>
          </div>
          <Link
            href="/dashboard/customer/bookings"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#12392e] hover:underline"
          >
            View all bookings
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        {loading ? (
          <div className="mt-4 space-y-3">
            {[0, 1, 2].map((i) => (
              <div key={i} className="h-16 animate-pulse rounded-2xl bg-[#f1f5f3]" />
            ))}
          </div>
        ) : recentBookings.length === 0 ? (
          <div className="mt-6 rounded-2xl border border-dashed border-[#d4e2db] bg-[#fbfdfb] px-6 py-10 text-center">
            <p className="text-sm font-medium text-text-primary">No bookings yet</p>
            <p className="mt-1 text-sm text-text-secondary">
              Browse our catering packages to submit your first event booking request.
            </p>
            <Link
              href="/packages"
              className="mt-4 inline-flex items-center rounded-xl bg-[#12392e] px-4 py-2 text-sm font-semibold text-white hover:bg-[#0d2c23]"
            >
              Browse Catering Packages
            </Link>
          </div>
        ) : (
          <div className="mt-4 divide-y divide-border-subtle">
            {recentBookings.map((booking) => (
              <div
                key={booking.id}
                className="flex flex-wrap items-center justify-between gap-4 py-4"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-xs font-semibold text-[#5f7a6f]">
                      {booking.bookingNumber}
                    </span>
                    <BookingStatusBadge status={booking.status} />
                    <PaymentStatusBadge
                      status={booking.paymentStatus}
                      awaitingPayment={booking.awaitingPayment}
                    />
                  </div>
                  <p className="mt-1 truncate text-base font-semibold text-text-primary">
                    {booking.packageSnapshot.name}
                  </p>
                  <p className="mt-0.5 text-xs text-text-secondary">
                    {formatShortDate(booking.eventDate)} &middot; {booking.guestCount} guests &middot;{" "}
                    {booking.eventLocation}
                  </p>
                </div>

                <div className="flex items-center gap-4">
                  <div className="text-right">
                    <p className="font-serif text-lg font-semibold text-[#12392e]">
                      {formatMoney(booking.totalAmount)}
                    </p>
                    <p className="text-xs text-[#6f827a]">Total</p>
                  </div>
                  <Link
                    href={`/dashboard/customer/bookings/${booking.id}`}
                    className="rounded-xl border border-border-subtle px-3.5 py-2 text-xs font-semibold text-text-primary transition-colors hover:bg-[#f4f8f6]"
                  >
                    {booking.awaitingPayment ? "View & Pay" : "Details"}
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
