export type BookingStatus =
  | "pending"
  | "confirmed"
  | "preparation"
  | "in_progress"
  | "completed"
  | "rejected"
  | "cancelled";

export type BookingPaymentStatus = "unpaid" | "pending" | "paid" | "failed" | "refunded";

export type PaymentStatus = "pending" | "paid" | "failed" | "refunded";

export type MenuItem = {
  name: string;
  image?: string;
  description?: string;
  foodCategory: string;
};

export type BookingPerson = {
  id: string;
  name: string;
  email?: string;
  image: string | null;
  phone?: string | null;
};

export type BookingRecord = {
  id: string;
  bookingNumber: string;
  customerId: string;
  managerId: string;
  packageId: string;
  packageSnapshot: {
    name: string;
    image: string;
    categoryName: string;
    pricePerPerson: number;
    minimumGuestCount: number;
    menuItems: MenuItem[];
  };
  eventType: string;
  eventDate: string;
  eventLocation: string;
  guestCount: number;
  specialInstructions: string;
  totalAmount: number;
  currency: string;
  status: BookingStatus;
  paymentStatus: BookingPaymentStatus;
  awaitingPayment: boolean;
  statusHistory: Array<{
    status: BookingStatus;
    changedBy: string;
    changedAt: string;
    note?: string;
  }>;
  rejectionReason?: string;
  customer: BookingPerson | null;
  manager: BookingPerson | null;
  createdAt: string;
  updatedAt: string;
};

export type PaymentRecord = {
  id: string;
  bookingId: string;
  bookingNumber?: string;
  customerId: string;
  managerId: string;
  provider: "stripe" | "sslcommerz";
  transactionId: string;
  sessionId: string;
  stripeSessionId?: string;
  amount: number;
  amountCents?: number;
  currency: string;
  status: PaymentStatus;
  paymentMethod?: string;
  gatewayResponse?: Record<string, unknown>;
  customerName?: string;
  customerEmail?: string;
  managerName?: string;
  packageName?: string;
  verifiedAt: string | null;
  createdAt: string | null;
  updatedAt: string | null;
};

export type PaginationMeta = {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
};

export function formatMoney(value: number, currency = "BDT") {
  const code = (currency || "BDT").toUpperCase();
  const formatted = new Intl.NumberFormat("en-US", {
    maximumFractionDigits: 2,
  }).format(Number(value) || 0);
  if (code === "BDT") {
    return `${formatted} BDT`;
  }
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: code,
    maximumFractionDigits: 2,
  }).format(Number(value) || 0);
}

export function formatShortDate(value: string | null | undefined) {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

export function formatDateTime(value: string | null | undefined) {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export const BOOKING_STATUS_META: Record<
  BookingStatus,
  { label: string; badgeClass: string }
> = {
  pending: {
    label: "Pending",
    badgeClass: "border-[#f2dfb8] bg-[#fff8ea] text-[#8a5a10]",
  },
  confirmed: {
    label: "Confirmed",
    badgeClass: "border-[#cfe3fa] bg-[#eff6ff] text-[#1e4d8c]",
  },
  preparation: {
    label: "Preparation",
    badgeClass: "border-[#dcd7fe] bg-[#f5f3ff] text-[#553c9a]",
  },
  in_progress: {
    label: "In Progress",
    badgeClass: "border-[#b7e4d4] bg-[#ebfaf4] text-[#0f5b43]",
  },
  completed: {
    label: "Completed",
    badgeClass: "border-[#c7e4d3] bg-[#edf6f1] text-[#12392e]",
  },
  rejected: {
    label: "Rejected",
    badgeClass: "border-[#f2cfca] bg-[#fdf2f0] text-[#9b2c23]",
  },
  cancelled: {
    label: "Cancelled",
    badgeClass: "border-[#dfe5e2] bg-[#f3f6f5] text-[#5a6b65]",
  },
};

export function getPaymentBadge(
  paymentStatus: BookingPaymentStatus | PaymentStatus,
  awaitingPayment = false,
): { label: string; badgeClass: string } {
  if (awaitingPayment && paymentStatus !== "paid" && paymentStatus !== "refunded") {
    return {
      label: "Awaiting Payment",
      badgeClass: "border-[#f5cfa0] bg-[#fff4e5] text-[#9a4d09]",
    };
  }
  switch (paymentStatus) {
    case "paid":
      return {
        label: "Paid",
        badgeClass: "border-[#c7e4d3] bg-[#edf6f1] text-[#12392e]",
      };
    case "pending":
      return {
        label: "Pending",
        badgeClass: "border-[#f2dfb8] bg-[#fff8ea] text-[#8a5a10]",
      };
    case "failed":
      return {
        label: "Failed",
        badgeClass: "border-[#f2cfca] bg-[#fdf2f0] text-[#9b2c23]",
      };
    case "refunded":
      return {
        label: "Refunded",
        badgeClass: "border-[#d8def5] bg-[#f2f4fc] text-[#35468a]",
      };
    default:
      return {
        label: "Unpaid",
        badgeClass: "border-[#dfe5e2] bg-[#f3f6f5] text-[#5a6b65]",
      };
  }
}

export const EVENT_PROGRESS_STEPS: BookingStatus[] = [
  "confirmed",
  "preparation",
  "in_progress",
  "completed",
];

export function nextProgressStep(status: BookingStatus): BookingStatus | null {
  if (status === "confirmed") return "preparation";
  if (status === "preparation") return "in_progress";
  if (status === "in_progress") return "completed";
  return null;
}
