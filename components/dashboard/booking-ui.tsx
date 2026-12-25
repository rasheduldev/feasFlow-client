"use client";

import { useEffect, useRef } from "react";
import { CheckCircle2, Circle, XCircle } from "lucide-react";

import { emitToast } from "@/components/ui/toaster";

import {
  BOOKING_STATUS_META,
  EVENT_PROGRESS_STEPS,
  formatDateTime,
  formatMoney,
  formatShortDate,
  getPaymentBadge,
  type BookingPaymentStatus,
  type BookingRecord,
  type BookingStatus,
  type PaymentRecord,
  type PaymentStatus,
} from "@/lib/booking-types";
import { cn } from "@/lib/utils";

export function BookingStatusBadge({ status }: { status: BookingStatus }) {
  const meta = BOOKING_STATUS_META[status] || BOOKING_STATUS_META.pending;
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-2.5 py-1 text-xs font-semibold",
        meta.badgeClass,
      )}
    >
      {meta.label}
    </span>
  );
}

export function PaymentStatusBadge({
  status,
  awaitingPayment = false,
}: {
  status: BookingPaymentStatus | PaymentStatus;
  awaitingPayment?: boolean;
}) {
  const meta = getPaymentBadge(status, awaitingPayment);
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-2.5 py-1 text-xs font-semibold",
        meta.badgeClass,
      )}
    >
      {meta.label}
    </span>
  );
}

export function EventProgressTracker({ status }: { status: BookingStatus }) {
  if (status === "rejected" || status === "cancelled") {
    return (
      <div className="flex items-center gap-2 rounded-xl border border-[#f2cfca] bg-[#fdf2f0] px-4 py-3 text-sm text-[#9b2c23]">
        <XCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
        <span>
          This booking was {status === "rejected" ? "rejected by the catering manager" : "cancelled"}.
        </span>
      </div>
    );
  }

  if (status === "pending") {
    return (
      <div className="flex items-center gap-2 rounded-xl border border-[#f2dfb8] bg-[#fff8ea] px-4 py-3 text-sm text-[#8a5a10]">
        <Circle className="h-4 w-4 shrink-0" aria-hidden="true" />
        <span>Awaiting review from the catering manager.</span>
      </div>
    );
  }

  const currentIdx = EVENT_PROGRESS_STEPS.indexOf(status);

  return (
    <ol className="grid gap-3 sm:grid-cols-4">
      {EVENT_PROGRESS_STEPS.map((step, index) => {
        const done = index <= currentIdx;
        const current = index === currentIdx;
        const label = BOOKING_STATUS_META[step].label;
        return (
          <li
            key={step}
            className={cn(
              "flex items-center gap-2.5 rounded-xl border px-3.5 py-3 text-xs font-semibold transition-colors",
              done
                ? "border-[#bfe0cd] bg-[#edf6f1] text-[#12392e]"
                : "border-border-subtle bg-[#fafcfb] text-[#7a8882]",
              current && "ring-2 ring-[#a8f070]/60",
            )}
          >
            {done ? (
              <CheckCircle2 className="h-4 w-4 shrink-0 text-[#12392e]" aria-hidden="true" />
            ) : (
              <Circle className="h-4 w-4 shrink-0 text-[#9aa8a2]" aria-hidden="true" />
            )}
            <span>{label}</span>
          </li>
        );
      })}
    </ol>
  );
}

export function NoticeBanner({
  notice,
  onDismiss,
}: {
  notice: { type: "success" | "error" | "info"; text: string } | null;
  onDismiss?: () => void;
}) {
  const lastShownRef = useRef<string>("");

  useEffect(() => {
    if (!notice) {
      lastShownRef.current = "";
      return;
    }
    const key = `${notice.type}:${notice.text}`;
    if (lastShownRef.current !== key) {
      lastShownRef.current = key;
      emitToast(notice.type, notice.text);
    }
  }, [notice]);

  if (!notice) return null;
  const styles =
    notice.type === "success"
      ? "border-[#c7e4d3] bg-[#edf6f1] text-[#12392e]"
      : notice.type === "error"
        ? "border-[#f2cfca] bg-[#fdf2f0] text-[#9b2c23]"
        : "border-[#cfe3fa] bg-[#eff6ff] text-[#1e4d8c]";

  return (
    <div
      role="status"
      className={cn(
        "flex items-start justify-between gap-3 rounded-2xl border px-4 py-3 text-sm font-medium",
        styles,
      )}
    >
      <span>{notice.text}</span>
      {onDismiss && (
        <button
          type="button"
          onClick={onDismiss}
          className="shrink-0 text-xs font-semibold underline opacity-80 hover:opacity-100"
        >
          Dismiss
        </button>
      )}
    </div>
  );
}

export function BookingDetailsModal({
  booking,
  onClose,
}: {
  booking: BookingRecord | null;
  onClose: () => void;
}) {
  if (!booking) return null;
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0f241d]/50 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label={`Booking ${booking.bookingNumber}`}
    >
      <div className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-3xl border border-border-subtle bg-white p-6 shadow-2xl sm:p-7">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-border-subtle pb-4">
          <div>
            <p className="text-xs font-semibold tracking-[0.16em] text-[#5f7a6f] uppercase">
              {booking.bookingNumber}
            </p>
            <h3 className="mt-1 font-serif text-2xl font-semibold text-text-primary">
              {booking.packageSnapshot.name}
            </h3>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <BookingStatusBadge status={booking.status} />
            <PaymentStatusBadge
              status={booking.paymentStatus}
              awaitingPayment={booking.awaitingPayment}
            />
            <button
              type="button"
              onClick={onClose}
              className="ml-2 rounded-lg border border-border-subtle px-3 py-1.5 text-xs font-semibold text-text-secondary hover:bg-[#f4f8f6]"
            >
              Close
            </button>
          </div>
        </div>

        <div className="mt-5 space-y-5">
          <EventProgressTracker status={booking.status} />

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-2xl border border-border-subtle bg-[#fbfdfb] p-4 text-sm">
              <p className="text-xs font-semibold tracking-wider text-[#5f7a6f] uppercase">Event</p>
              <dl className="mt-2 space-y-1.5 text-text-secondary">
                <div className="flex justify-between gap-2">
                  <dt>Type:</dt>
                  <dd className="font-medium text-text-primary">{booking.eventType}</dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt>Date:</dt>
                  <dd className="font-medium text-text-primary">{formatShortDate(booking.eventDate)}</dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt>Guests:</dt>
                  <dd className="font-medium text-text-primary">{booking.guestCount}</dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt>Price / person:</dt>
                  <dd className="font-medium text-text-primary">
                    {formatMoney(booking.packageSnapshot.pricePerPerson)}
                  </dd>
                </div>
                <div className="flex justify-between gap-2 border-t border-border-subtle pt-1.5">
                  <dt className="font-semibold text-text-primary">Total Amount:</dt>
                  <dd className="font-serif text-base font-semibold text-[#12392e]">
                    {formatMoney(booking.totalAmount)}
                  </dd>
                </div>
              </dl>
            </div>

            <div className="rounded-2xl border border-border-subtle bg-[#fbfdfb] p-4 text-sm">
              <p className="text-xs font-semibold tracking-wider text-[#5f7a6f] uppercase">
                Parties &amp; Venue
              </p>
              <dl className="mt-2 space-y-1.5 text-text-secondary">
                <div>
                  <dt className="text-xs text-[#6f827a]">Customer</dt>
                  <dd className="font-medium text-text-primary">
                    {booking.customer?.name || "—"}
                    {booking.customer?.email ? ` (${booking.customer.email})` : ""}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-[#6f827a]">Catering Manager</dt>
                  <dd className="font-medium text-text-primary">{booking.manager?.name || "—"}</dd>
                </div>
                <div>
                  <dt className="text-xs text-[#6f827a]">Event Location</dt>
                  <dd className="font-medium text-text-primary">{booking.eventLocation}</dd>
                </div>
              </dl>
            </div>
          </div>

          {booking.specialInstructions && (
            <div className="rounded-2xl border border-border-subtle bg-[#fbfdfb] p-4 text-sm">
              <p className="text-xs font-semibold tracking-wider text-[#5f7a6f] uppercase">
                Special Instructions
              </p>
              <p className="mt-1.5 whitespace-pre-line text-text-secondary">
                {booking.specialInstructions}
              </p>
            </div>
          )}

          {booking.rejectionReason && (
            <div className="rounded-2xl border border-[#f2cfca] bg-[#fdf2f0] p-4 text-sm text-[#9b2c23]">
              <p className="text-xs font-semibold tracking-wider uppercase">Rejection Reason</p>
              <p className="mt-1.5">{booking.rejectionReason}</p>
            </div>
          )}

          <div>
            <p className="text-xs font-semibold tracking-wider text-[#5f7a6f] uppercase">
              Included Menu Items ({booking.packageSnapshot.menuItems.length})
            </p>
            {booking.packageSnapshot.menuItems.length === 0 ? (
              <p className="mt-2 text-sm text-text-secondary">No menu items recorded.</p>
            ) : (
              <div className="mt-2 grid gap-2 sm:grid-cols-2">
                {booking.packageSnapshot.menuItems.map((item, idx) => (
                  <div
                    key={`${item.name}-${idx}`}
                    className="rounded-xl border border-border-subtle bg-white px-3.5 py-2.5 text-sm"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-medium text-text-primary">{item.name}</span>
                      {item.foodCategory && (
                        <span className="rounded-full bg-[#edf6f1] px-2 py-0.5 text-[11px] font-medium text-[#12392e]">
                          {item.foodCategory}
                        </span>
                      )}
                    </div>
                    {item.description && (
                      <p className="mt-1 text-xs text-text-secondary">{item.description}</p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          {booking.statusHistory.length > 0 && (
            <div>
              <p className="text-xs font-semibold tracking-wider text-[#5f7a6f] uppercase">
                Status History
              </p>
              <ul className="mt-2 space-y-1.5 text-xs text-text-secondary">
                {booking.statusHistory.map((entry, idx) => (
                  <li key={`${entry.status}-${idx}`} className="flex flex-wrap justify-between gap-2">
                    <span className="font-medium text-text-primary">
                      {BOOKING_STATUS_META[entry.status]?.label || entry.status}
                      {entry.note ? ` — ${entry.note}` : ""}
                    </span>
                    <span>{formatDateTime(entry.changedAt)}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export function TransactionDetailsModal({
  payment,
  onClose,
}: {
  payment: PaymentRecord | null;
  onClose: () => void;
}) {
  if (!payment) return null;
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0f241d]/50 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label={`Transaction ${payment.transactionId}`}
    >
      <div className="w-full max-w-lg rounded-3xl border border-border-subtle bg-white p-6 shadow-2xl">
        <div className="flex items-start justify-between gap-4 border-b border-border-subtle pb-4">
          <div>
            <p className="text-xs font-semibold tracking-[0.16em] text-[#5f7a6f] uppercase">
              Transaction Details
            </p>
            <h3 className="mt-1 font-mono text-base font-semibold text-text-primary">
              {payment.transactionId}
            </h3>
          </div>
          <PaymentStatusBadge status={payment.status} />
        </div>

        <dl className="mt-4 space-y-2.5 text-sm">
          <div className="flex justify-between gap-3">
            <dt className="text-text-secondary">Booking Number</dt>
            <dd className="font-medium text-text-primary">{payment.bookingNumber || payment.bookingId}</dd>
          </div>
          <div className="flex justify-between gap-3">
            <dt className="text-text-secondary">Package</dt>
            <dd className="font-medium text-text-primary">{payment.packageName || "—"}</dd>
          </div>
          <div className="flex justify-between gap-3">
            <dt className="text-text-secondary">Customer</dt>
            <dd className="font-medium text-text-primary">{payment.customerName || "—"}</dd>
          </div>
          <div className="flex justify-between gap-3">
            <dt className="text-text-secondary">Manager</dt>
            <dd className="font-medium text-text-primary">{payment.managerName || "—"}</dd>
          </div>
          <div className="flex justify-between gap-3">
            <dt className="text-text-secondary">Amount</dt>
            <dd className="font-serif text-lg font-semibold text-[#12392e]">
              {formatMoney(payment.amount, payment.currency)}
            </dd>
          </div>
          <div className="flex justify-between gap-3">
            <dt className="text-text-secondary">Method</dt>
            <dd className="font-medium text-text-primary">
              {payment.paymentMethod || payment.provider}
            </dd>
          </div>
          <div className="flex justify-between gap-3">
            <dt className="text-text-secondary">Session ID</dt>
            <dd className="max-w-[240px] truncate font-mono text-xs text-text-secondary">
              {payment.stripeSessionId || payment.sessionId || "—"}
            </dd>
          </div>
          <div className="flex justify-between gap-3">
            <dt className="text-text-secondary">Created</dt>
            <dd className="text-text-primary">{formatDateTime(payment.createdAt)}</dd>
          </div>
          <div className="flex justify-between gap-3">
            <dt className="text-text-secondary">Verified At</dt>
            <dd className="text-text-primary">{formatDateTime(payment.verifiedAt)}</dd>
          </div>
        </dl>

        <div className="mt-6 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl bg-[#12392e] px-4 py-2 text-sm font-semibold text-white hover:bg-[#0d2c23]"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
