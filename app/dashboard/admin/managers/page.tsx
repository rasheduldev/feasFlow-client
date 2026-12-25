"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Building2,
  CalendarDays,
  CheckCircle2,
  Eye,
  Loader2,
  Mail,
  Package,
  Phone,
  Search,
  Shield,
  ShieldAlert,
  UserPlus,
  X,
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
  type BookingPaymentStatus,
  type BookingStatus,
} from "@/lib/booking-types";

type ManagerUser = {
  id: string;
  name: string;
  email: string;
  image: string | null;
  role: "customer" | "manager" | "admin";
  phone: string | null;
  address?: string | null;
  businessName?: string | null;
  businessDescription?: string | null;
  businessPhone?: string | null;
  businessAddress?: string | null;
  status: string;
  createdAt: string | null;
};

type ManagerDetailsPayload = {
  user: ManagerUser;
  packages: Array<{
    id: string;
    name: string;
    categoryName: string;
    pricePerPerson: number;
    minimumGuestCount: number;
    isActive: boolean;
  }>;
  bookings: Array<{
    id: string;
    bookingNumber: string;
    packageName: string;
    eventDate: string;
    guestCount: number;
    totalAmount: number;
    status: BookingStatus;
    paymentStatus: BookingPaymentStatus;
  }>;
};

export default function AdminManagersPage() {
  const [managers, setManagers] = useState<ManagerUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | "active" | "inactive">("all");
  const [notice, setNotice] = useState<{ type: "success" | "error" | "info"; text: string } | null>(
    null,
  );

  // Authorize manager modal
  const [authOpen, setAuthOpen] = useState(false);
  const [customers, setCustomers] = useState<ManagerUser[]>([]);
  const [customersLoading, setCustomersLoading] = useState(false);
  const [customerSearch, setCustomerSearch] = useState("");
  const [selectedCustomerId, setSelectedCustomerId] = useState("");
  const [businessName, setBusinessName] = useState("");
  const [businessPhone, setBusinessPhone] = useState("");
  const [authorizing, setAuthorizing] = useState(false);

  // Status toggle confirmation
  const [statusTarget, setStatusTarget] = useState<{
    manager: ManagerUser;
    nextStatus: "active" | "inactive";
  } | null>(null);
  const [updatingStatus, setUpdatingStatus] = useState(false);

  // Manager details modal
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [detailsLoading, setDetailsLoading] = useState(false);
  const [details, setDetails] = useState<ManagerDetailsPayload | null>(null);
  const [detailsTab, setDetailsTab] = useState<"packages" | "bookings">("packages");

  const loadManagers = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ role: "manager" });
      if (search.trim()) params.set("q", search.trim());
      const res = await apiFetch<ManagerUser[]>(`/users?${params.toString()}`);
      setManagers(res.data || []);
    } catch (e) {
      setNotice({
        type: "error",
        text: e instanceof Error ? e.message : "Failed to load catering managers.",
      });
    } finally {
      setLoading(false);
    }
  }, [search]);

  useEffect(() => {
    void loadManagers();
  }, [loadManagers]);

  const filteredManagers = useMemo(() => {
    if (statusFilter === "all") return managers;
    return managers.filter((m) =>
      statusFilter === "inactive" ? m.status === "inactive" : m.status !== "inactive",
    );
  }, [managers, statusFilter]);

  const stats = useMemo(() => {
    const total = managers.length;
    const inactive = managers.filter((m) => m.status === "inactive").length;
    return { total, active: total - inactive, inactive };
  }, [managers]);

  async function openAuthorizeModal() {
    setAuthOpen(true);
    setSelectedCustomerId("");
    setCustomerSearch("");
    setBusinessName("");
    setBusinessPhone("");
    setCustomersLoading(true);
    try {
      const res = await apiFetch<ManagerUser[]>("/users?role=customer");
      setCustomers(res.data || []);
    } catch (e) {
      setNotice({
        type: "error",
        text: e instanceof Error ? e.message : "Could not load customer accounts.",
      });
    } finally {
      setCustomersLoading(false);
    }
  }

  const filteredCustomers = useMemo(() => {
    const q = customerSearch.trim().toLowerCase();
    if (!q) return customers;
    return customers.filter(
      (c) =>
        c.name.toLowerCase().includes(q) || c.email.toLowerCase().includes(q),
    );
  }, [customers, customerSearch]);

  async function handleAuthorizeSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedCustomerId) {
      setNotice({ type: "error", text: "Please select a customer account to authorize." });
      return;
    }
    setAuthorizing(true);
    setNotice(null);
    try {
      await apiFetch(`/users/${encodeURIComponent(selectedCustomerId)}/role`, {
        method: "PATCH",
        body: JSON.stringify({
          role: "manager",
          businessName: businessName.trim(),
          businessPhone: businessPhone.trim(),
        }),
      });
      setAuthOpen(false);
      setNotice({
        type: "success",
        text: "Customer authorized as a Catering Manager.",
      });
      await loadManagers();
    } catch (e) {
      setNotice({
        type: "error",
        text: e instanceof Error ? e.message : "Could not authorize catering manager.",
      });
    } finally {
      setAuthorizing(false);
    }
  }

  async function handleConfirmStatus() {
    if (!statusTarget) return;
    setUpdatingStatus(true);
    setNotice(null);
    try {
      const res = await apiFetch(
        `/users/${encodeURIComponent(statusTarget.manager.id)}/status`,
        {
          method: "PATCH",
          body: JSON.stringify({ status: statusTarget.nextStatus }),
        },
      );
      setNotice({
        type: "success",
        text:
          res.message ||
          (statusTarget.nextStatus === "active"
            ? "Manager account activated."
            : "Manager account deactivated."),
      });
      setStatusTarget(null);
      await loadManagers();
    } catch (e) {
      setNotice({
        type: "error",
        text: e instanceof Error ? e.message : "Could not update manager status.",
      });
    } finally {
      setUpdatingStatus(false);
    }
  }

  async function openManagerDetails(manager: ManagerUser) {
    setDetailsOpen(true);
    setDetailsLoading(true);
    setDetailsTab("packages");
    setDetails({ user: manager, packages: [], bookings: [] });
    try {
      const res = await apiFetch<ManagerDetailsPayload>(
        `/users/${encodeURIComponent(manager.id)}/manager-details`,
      );
      if (res.data) setDetails(res.data);
    } catch (e) {
      setNotice({
        type: "error",
        text: e instanceof Error ? e.message : "Failed to load manager details.",
      });
    } finally {
      setDetailsLoading(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-serif text-2xl font-semibold text-text-primary">
            Manage Catering Managers
          </h2>
          <p className="mt-1 text-sm text-text-secondary">
            Authorize catering partners, activate or deactivate manager accounts, and inspect their
            packages and bookings.
          </p>
        </div>

        <button
          type="button"
          onClick={() => void openAuthorizeModal()}
          className="inline-flex items-center gap-2 rounded-xl bg-[#a8f070] px-4 py-2.5 text-sm font-bold text-[#12392e] shadow-sm transition-colors hover:bg-[#96de5d]"
        >
          <UserPlus className="h-4 w-4" aria-hidden="true" />
          Authorize Manager
        </button>
      </div>

      <NoticeBanner notice={notice} onDismiss={() => setNotice(null)} />

      <section className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-border-subtle bg-white p-5 shadow-sm">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-xs font-medium text-text-secondary">Total Managers</p>
              <p className="mt-2.5 font-serif text-3xl font-semibold text-text-primary">
                {stats.total}
              </p>
            </div>
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#edf6f1] text-[#12392e]">
              <Shield className="h-5 w-5" aria-hidden="true" />
            </span>
          </div>
        </div>

        <div className="rounded-2xl border border-border-subtle bg-white p-5 shadow-sm">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-xs font-medium text-text-secondary">Active Partners</p>
              <p className="mt-2.5 font-serif text-3xl font-semibold text-[#12392e]">
                {stats.active}
              </p>
            </div>
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#edf6f1] text-[#12392e]">
              <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
            </span>
          </div>
        </div>

        <div className="rounded-2xl border border-border-subtle bg-white p-5 shadow-sm">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-xs font-medium text-text-secondary">Inactive Accounts</p>
              <p className="mt-2.5 font-serif text-3xl font-semibold text-[#9b2c23]">
                {stats.inactive}
              </p>
            </div>
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#fdf2f0] text-[#9b2c23]">
              <ShieldAlert className="h-5 w-5" aria-hidden="true" />
            </span>
          </div>
        </div>
      </section>

      <section className="rounded-3xl border border-border-subtle bg-white p-5 shadow-sm sm:p-6">
        <div className="flex flex-wrap items-center gap-3 pb-5">
          <div className="relative min-w-[220px] flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6f827a]" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search managers by name or email..."
              className="w-full rounded-xl border border-border-subtle bg-white py-2.5 pl-9 pr-3 text-sm text-text-primary focus:border-[#12392e] focus:outline-none"
            />
          </div>

          <select
            aria-label="Filter managers by status"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as "all" | "active" | "inactive")}
            className="rounded-xl border border-border-subtle bg-white px-3.5 py-2.5 text-sm text-text-primary focus:border-[#12392e] focus:outline-none"
          >
            <option value="all">All statuses</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>
        </div>

        {loading ? (
          <div className="space-y-3">
            {[0, 1, 2].map((i) => (
              <div key={i} className="h-16 animate-pulse rounded-2xl bg-[#f1f5f3]" />
            ))}
          </div>
        ) : filteredManagers.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-[#d4e2db] bg-[#fbfdfb] px-6 py-12 text-center text-sm text-text-secondary">
            No catering managers match your search.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[780px] text-left text-sm">
              <thead>
                <tr className="border-b border-border-subtle text-xs font-semibold tracking-wider text-[#5f7a6f] uppercase">
                  <th className="py-3 pr-4">Manager</th>
                  <th className="py-3 pr-4">Business</th>
                  <th className="py-3 pr-4">Contact</th>
                  <th className="py-3 pr-4">Status</th>
                  <th className="py-3 pr-4">Joined</th>
                  <th className="py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-subtle">
                {filteredManagers.map((manager) => {
                  const isInactive = manager.status === "inactive";
                  return (
                    <tr key={manager.id} className="hover:bg-[#fafcfb]">
                      <td className="py-3.5 pr-4">
                        <p className="font-semibold text-text-primary">{manager.name}</p>
                        <p className="text-xs text-[#6f827a]">{manager.email}</p>
                      </td>
                      <td className="py-3.5 pr-4 text-text-primary">
                        {manager.businessName || "—"}
                      </td>
                      <td className="py-3.5 pr-4 text-text-secondary">
                        {manager.businessPhone || manager.phone || "—"}
                      </td>
                      <td className="py-3.5 pr-4">
                        <span
                          className={
                            isInactive
                              ? "inline-flex items-center rounded-full border border-[#f2cfca] bg-[#fdf2f0] px-2.5 py-0.5 text-xs font-semibold text-[#9b2c23]"
                              : "inline-flex items-center rounded-full border border-[#c7e4d3] bg-[#edf6f1] px-2.5 py-0.5 text-xs font-semibold text-[#12392e]"
                          }
                        >
                          {isInactive ? "Inactive" : "Active"}
                        </span>
                      </td>
                      <td className="py-3.5 pr-4 text-xs text-text-secondary">
                        {formatShortDate(manager.createdAt)}
                      </td>
                      <td className="py-3.5 text-right">
                        <div className="inline-flex items-center justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => void openManagerDetails(manager)}
                            className="inline-flex items-center gap-1 rounded-lg border border-border-subtle px-3 py-1.5 text-xs font-semibold text-text-primary hover:bg-[#f4f8f6]"
                          >
                            <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                            Details
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              setStatusTarget({
                                manager,
                                nextStatus: isInactive ? "active" : "inactive",
                              })
                            }
                            className={
                              isInactive
                                ? "rounded-lg bg-[#a8f070] px-3 py-1.5 text-xs font-bold text-[#12392e] hover:bg-[#96de5d]"
                                : "rounded-lg border border-[#f2cfca] bg-[#fdf2f0] px-3 py-1.5 text-xs font-semibold text-[#9b2c23] hover:bg-[#fbe5e1]"
                            }
                          >
                            {isInactive ? "Activate" : "Deactivate"}
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {authOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0f241d]/50 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-label="Authorize catering manager"
        >
          <form
            onSubmit={handleAuthorizeSubmit}
            className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-3xl border border-border-subtle bg-white p-6 shadow-2xl"
          >
            <div className="flex items-start justify-between gap-4 border-b border-border-subtle pb-4">
              <div>
                <h3 className="font-serif text-xl font-semibold text-text-primary">
                  Authorize Catering Manager
                </h3>
                <p className="mt-1 text-xs text-text-secondary">
                  Select a registered customer account to grant Catering Manager access.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setAuthOpen(false)}
                className="rounded-lg p-1 text-text-secondary hover:bg-[#f4f8f6]"
                aria-label="Close modal"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <div className="mt-4 space-y-4">
              <div>
                <label className="block text-sm font-medium text-text-primary">
                  Find Customer Account
                </label>
                <input
                  type="search"
                  value={customerSearch}
                  onChange={(e) => setCustomerSearch(e.target.value)}
                  placeholder="Filter customers by name or email..."
                  className="mt-1.5 w-full rounded-xl border border-border-subtle px-3 py-2 text-sm focus:border-[#12392e] focus:outline-none"
                />
                <div className="mt-2 max-h-44 overflow-y-auto rounded-xl border border-border-subtle bg-[#fbfdfb]">
                  {customersLoading ? (
                    <p className="p-3 text-xs text-text-secondary">Loading customers...</p>
                  ) : filteredCustomers.length === 0 ? (
                    <p className="p-3 text-xs text-text-secondary">
                      No matching customer accounts found.
                    </p>
                  ) : (
                    filteredCustomers.map((c) => (
                      <label
                        key={c.id}
                        className="flex cursor-pointer items-center gap-3 border-b border-border-subtle/60 px-3 py-2.5 text-sm last:border-b-0 hover:bg-[#edf6f1]/60"
                      >
                        <input
                          type="radio"
                          name="selectedCustomer"
                          value={c.id}
                          checked={selectedCustomerId === c.id}
                          onChange={() => setSelectedCustomerId(c.id)}
                          className="accent-[#12392e]"
                        />
                        <div className="min-w-0 flex-1">
                          <p className="truncate font-medium text-text-primary">{c.name}</p>
                          <p className="truncate text-xs text-[#6f827a]">{c.email}</p>
                        </div>
                      </label>
                    ))
                  )}
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-medium text-text-primary">
                    Business Name (optional)
                  </label>
                  <input
                    type="text"
                    maxLength={120}
                    value={businessName}
                    onChange={(e) => setBusinessName(e.target.value)}
                    placeholder="e.g., Royal Feast Catering"
                    className="mt-1 w-full rounded-xl border border-border-subtle px-3 py-2 text-sm focus:border-[#12392e] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-text-primary">
                    Business Phone (optional)
                  </label>
                  <input
                    type="tel"
                    maxLength={30}
                    value={businessPhone}
                    onChange={(e) => setBusinessPhone(e.target.value)}
                    placeholder="+1 (555) 123-4567"
                    className="mt-1 w-full rounded-xl border border-border-subtle px-3 py-2 text-sm focus:border-[#12392e] focus:outline-none"
                  />
                </div>
              </div>
            </div>

            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setAuthOpen(false)}
                className="rounded-xl border border-border-subtle px-4 py-2 text-sm font-semibold text-text-secondary hover:bg-[#f4f8f6]"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={authorizing || !selectedCustomerId}
                className="inline-flex items-center gap-2 rounded-xl bg-[#a8f070] px-4 py-2 text-sm font-bold text-[#12392e] hover:bg-[#96de5d] disabled:opacity-60"
              >
                {authorizing && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
                Authorize as Manager
              </button>
            </div>
          </form>
        </div>
      )}

      {statusTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0f241d]/50 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-label="Update manager status"
        >
          <div className="w-full max-w-md rounded-3xl border border-border-subtle bg-white p-6 shadow-2xl">
            <h3 className="font-serif text-xl font-semibold text-text-primary">
              {statusTarget.nextStatus === "active"
                ? "Activate Manager Account?"
                : "Deactivate Manager Account?"}
            </h3>
            <p className="mt-2 text-sm text-text-secondary">
              {statusTarget.nextStatus === "active"
                ? `Re-activating ${statusTarget.manager.name} will allow them to receive new catering bookings again.`
                : `Deactivating ${statusTarget.manager.name} will prevent new booking requests for their packages while preserving historical records.`}
            </p>
            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setStatusTarget(null)}
                className="rounded-xl border border-border-subtle px-4 py-2 text-sm font-semibold text-text-secondary hover:bg-[#f4f8f6]"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={updatingStatus}
                onClick={() => void handleConfirmStatus()}
                className={
                  statusTarget.nextStatus === "active"
                    ? "inline-flex items-center gap-2 rounded-xl bg-[#a8f070] px-4 py-2 text-sm font-bold text-[#12392e] hover:bg-[#96de5d] disabled:opacity-60"
                    : "inline-flex items-center gap-2 rounded-xl bg-[#9b2c23] px-4 py-2 text-sm font-semibold text-white hover:bg-[#7f221a] disabled:opacity-60"
                }
              >
                {updatingStatus && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
                Confirm
              </button>
            </div>
          </div>
        </div>
      )}

      {detailsOpen && details && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0f241d]/50 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-label="Manager details"
        >
          <div className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-3xl border border-border-subtle bg-white p-6 shadow-2xl sm:p-7">
            <div className="flex items-start justify-between gap-4 border-b border-border-subtle pb-4">
              <div>
                <p className="text-xs font-semibold tracking-[0.16em] text-[#5f7a6f] uppercase">
                  Catering Manager Profile
                </p>
                <h3 className="mt-1 font-serif text-2xl font-semibold text-text-primary">
                  {details.user.name}
                </h3>
                <div className="mt-1.5 flex flex-wrap gap-x-4 gap-y-1 text-xs text-text-secondary">
                  <span className="inline-flex items-center gap-1">
                    <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                    {details.user.email}
                  </span>
                  {(details.user.businessPhone || details.user.phone) && (
                    <span className="inline-flex items-center gap-1">
                      <Phone className="h-3.5 w-3.5" aria-hidden="true" />
                      {details.user.businessPhone || details.user.phone}
                    </span>
                  )}
                  {details.user.businessName && (
                    <span className="inline-flex items-center gap-1">
                      <Building2 className="h-3.5 w-3.5" aria-hidden="true" />
                      {details.user.businessName}
                    </span>
                  )}
                </div>
              </div>
              <button
                type="button"
                onClick={() => setDetailsOpen(false)}
                className="rounded-lg border border-border-subtle px-3 py-1.5 text-xs font-semibold text-text-secondary hover:bg-[#f4f8f6]"
              >
                Close
              </button>
            </div>

            {details.user.businessDescription && (
              <p className="mt-4 rounded-2xl border border-border-subtle bg-[#fbfdfb] p-3.5 text-sm text-text-secondary">
                {details.user.businessDescription}
              </p>
            )}

            <div className="mt-5 flex gap-2 border-b border-border-subtle pb-3">
              <button
                type="button"
                onClick={() => setDetailsTab("packages")}
                className={
                  detailsTab === "packages"
                    ? "inline-flex items-center gap-1.5 rounded-xl bg-[#12392e] px-3.5 py-2 text-xs font-semibold text-white"
                    : "inline-flex items-center gap-1.5 rounded-xl border border-border-subtle px-3.5 py-2 text-xs font-semibold text-text-secondary"
                }
              >
                <Package className="h-3.5 w-3.5" aria-hidden="true" />
                Packages ({details.packages.length})
              </button>
              <button
                type="button"
                onClick={() => setDetailsTab("bookings")}
                className={
                  detailsTab === "bookings"
                    ? "inline-flex items-center gap-1.5 rounded-xl bg-[#12392e] px-3.5 py-2 text-xs font-semibold text-white"
                    : "inline-flex items-center gap-1.5 rounded-xl border border-border-subtle px-3.5 py-2 text-xs font-semibold text-text-secondary"
                }
              >
                <CalendarDays className="h-3.5 w-3.5" aria-hidden="true" />
                Bookings ({details.bookings.length})
              </button>
            </div>

            {detailsLoading ? (
              <div className="mt-4 space-y-2">
                {[0, 1, 2].map((i) => (
                  <div key={i} className="h-12 animate-pulse rounded-xl bg-[#f1f5f3]" />
                ))}
              </div>
            ) : detailsTab === "packages" ? (
              details.packages.length === 0 ? (
                <p className="mt-4 text-sm text-text-secondary">
                  This manager has not created any packages yet.
                </p>
              ) : (
                <div className="mt-4 divide-y divide-border-subtle">
                  {details.packages.map((pkg) => (
                    <div key={pkg.id} className="flex items-center justify-between gap-4 py-3 text-sm">
                      <div>
                        <p className="font-semibold text-text-primary">{pkg.name}</p>
                        <p className="text-xs text-text-secondary">
                          {pkg.categoryName} &middot; Min {pkg.minimumGuestCount} guests
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="font-serif font-semibold text-[#12392e]">
                          {formatMoney(pkg.pricePerPerson)} / guest
                        </p>
                        <p className="text-xs text-[#6f827a]">
                          {pkg.isActive ? "Active" : "Inactive"}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )
            ) : details.bookings.length === 0 ? (
              <p className="mt-4 text-sm text-text-secondary">
                No bookings associated with this manager yet.
              </p>
            ) : (
              <div className="mt-4 overflow-x-auto">
                <table className="w-full min-w-[560px] text-left text-xs">
                  <thead>
                    <tr className="border-b border-border-subtle text-[#5f7a6f] uppercase">
                      <th className="py-2 pr-3">Booking</th>
                      <th className="py-2 pr-3">Date</th>
                      <th className="py-2 pr-3">Total</th>
                      <th className="py-2 pr-3">Status</th>
                      <th className="py-2">Payment</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border-subtle">
                    {details.bookings.map((b) => (
                      <tr key={b.id}>
                        <td className="py-2.5 pr-3">
                          <p className="font-semibold text-text-primary">{b.packageName}</p>
                          <p className="font-mono text-[#6f827a]">{b.bookingNumber}</p>
                        </td>
                        <td className="py-2.5 pr-3 text-text-secondary">
                          {formatShortDate(b.eventDate)}
                        </td>
                        <td className="py-2.5 pr-3 font-semibold text-[#12392e]">
                          {formatMoney(b.totalAmount)}
                        </td>
                        <td className="py-2.5 pr-3">
                          <BookingStatusBadge status={b.status} />
                        </td>
                        <td className="py-2.5">
                          <PaymentStatusBadge status={b.paymentStatus} />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
