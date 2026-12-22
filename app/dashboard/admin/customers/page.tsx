"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  CalendarDays,
  Eye,
  Mail,
  Phone,
  Search,
  ShieldCheck,
  UserCircle2,
  UserCog,
  Users,
  X,
} from "lucide-react";

import { apiFetch } from "@/lib/api-client";

type Role = "customer" | "manager" | "admin";

type ManagedUser = {
  id: string;
  name: string;
  email: string;
  image: string | null;
  role: Role;
  phone: string | null;
  status?: string;
  createdAt: string | null;
};

const ROLE_OPTIONS: { value: Role; label: string; description: string }[] = [
  { value: "customer", label: "Customer", description: "Can browse and book services." },
  { value: "manager", label: "Manager", description: "Can manage catering operations." },
  { value: "admin", label: "Admin", description: "Can manage the platform." },
];

function roleBadge(role: Role) {
  if (role === "admin") return "bg-[#edf6f1] text-[#12392e] border-[#d7e8df]";
  if (role === "manager") return "bg-[#fff8ea] text-[#8a5a10] border-[#f2dfb8]";
  return "bg-[#f3f6f5] text-[#425650] border-[#e3e9e5]";
}

function formatDate(value: string | null) {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" });
}

function formatDateTime(value: string | null) {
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

export default function AdminCustomersPage() {
  const [users, setUsers] = useState<ManagedUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [roleFilter, setRoleFilter] = useState<"all" | Role>("all");
  const [savingId, setSavingId] = useState<string | null>(null);
  const [notice, setNotice] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const [pendingChange, setPendingChange] = useState<{ user: ManagedUser; nextRole: Role } | null>(null);
  const [detailsUser, setDetailsUser] = useState<ManagedUser | null>(null);
  const [detailsLoading, setDetailsLoading] = useState(false);
  const [detailsError, setDetailsError] = useState<string | null>(null);
  const requestSeq = useRef(0);

  async function loadUsers(options?: { q?: string; role?: "all" | Role }) {
    const seq = ++requestSeq.current;
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams();
      const q = options ? options.q ?? "" : query.trim();
      const role = options ? options.role ?? "all" : roleFilter;
      if (q.trim()) params.set("q", q.trim());
      if (role !== "all") params.set("role", role);
      const res = await apiFetch<ManagedUser[]>(`/users?${params.toString()}`);
      if (seq !== requestSeq.current) return;
      setUsers(res.data || []);
    } catch (e) {
      if (seq !== requestSeq.current) return;
      setError(e instanceof Error ? e.message : "Failed to load users.");
    } finally {
      if (seq === requestSeq.current) setLoading(false);
    }
  }

  async function openUserDetails(user: ManagedUser) {
    setDetailsUser(user);
    setDetailsLoading(true);
    setDetailsError(null);
    try {
      const res = await apiFetch<ManagedUser>(`/users/${encodeURIComponent(user.id)}`);
      setDetailsUser(res.data || user);
    } catch (e) {
      setDetailsError(e instanceof Error ? e.message : "Failed to load user details.");
    } finally {
      setDetailsLoading(false);
    }
  }

  useEffect(() => {
    void loadUsers({ q: "", role: "all" });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function handleQueryChange(value: string) {
    setQuery(value);
    void loadUsers({ q: value, role: roleFilter });
  }

  function handleRoleFilterChange(value: "all" | Role) {
    setRoleFilter(value);
    void loadUsers({ q: query, role: value });
  }

  const filtered = users;

  const counts = useMemo(() => {
    return {
      total: users.length,
      customer: users.filter((u) => u.role === "customer").length,
      manager: users.filter((u) => u.role === "manager").length,
      admin: users.filter((u) => u.role === "admin").length,
    };
  }, [users]);

  function requestRoleChange(user: ManagedUser, nextRole: Role) {
    if (nextRole === user.role) return;
    setNotice(null);
    setPendingChange({ user, nextRole });
  }

  async function confirmRoleChange() {
    if (!pendingChange) return;
    const { user, nextRole } = pendingChange;
    setSavingId(user.id);
    setNotice(null);
    try {
      await apiFetch(`/users/${encodeURIComponent(user.id)}/role`, {
        method: "PATCH",
        body: JSON.stringify({ role: nextRole }),
      });

      setUsers((prev) => prev.map((u) => (u.id === user.id ? { ...u, role: nextRole } : u)));
      setDetailsUser((prev) => (prev?.id === user.id ? { ...prev, role: nextRole } : prev));
      setNotice({
        type: "success",
        text: `${user.name || "User"} is now a ${nextRole}.`,
      });
      setPendingChange(null);
    } catch (e) {
      setNotice({ type: "error", text: e instanceof Error ? e.message : "Failed to update role." });
    } finally {
      setSavingId(null);
    }
  }

  return (
    <div className="space-y-6">
      <section className="rounded-3xl border border-border-subtle bg-white p-6 shadow-sm sm:p-8">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="text-xs font-semibold tracking-[0.18em] text-brand-primary/70 uppercase">
              User management
            </p>
            <h2 className="mt-2 font-serif text-2xl font-semibold tracking-tight text-text-primary sm:text-3xl">
              Manage Customers
            </h2>
            <p className="mt-3 max-w-2xl text-sm leading-6 text-text-secondary">
              View registered users, search by name or email, and assign roles. Role management is
              restricted to admins by the backend API.
            </p>
          </div>
          <button
            type="button"
            onClick={() => void loadUsers()}
            className="inline-flex min-h-[44px] items-center justify-center rounded-[10px] border border-border-subtle bg-white px-4 py-2.5 text-sm font-semibold text-[#12392e] transition-colors hover:bg-surface-muted"
          >
            Refresh list
          </button>
        </div>

        <div className="mt-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <div className="rounded-2xl bg-surface-muted px-4 py-4">
            <div className="flex items-center gap-2 text-[#526660]">
              <Users className="h-4 w-4" aria-hidden="true" />
              <p className="text-sm font-medium">Total users</p>
            </div>
            <p className="mt-2 font-serif text-2xl font-semibold text-text-primary">{counts.total}</p>
          </div>
          <div className="rounded-2xl bg-surface-muted px-4 py-4">
            <p className="text-sm font-medium text-[#526660]">Customers</p>
            <p className="mt-2 font-serif text-2xl font-semibold text-text-primary">{counts.customer}</p>
          </div>
          <div className="rounded-2xl bg-surface-muted px-4 py-4">
            <p className="text-sm font-medium text-[#526660]">Managers</p>
            <p className="mt-2 font-serif text-2xl font-semibold text-text-primary">{counts.manager}</p>
          </div>
          <div className="rounded-2xl bg-surface-muted px-4 py-4">
            <p className="text-sm font-medium text-[#526660]">Admins</p>
            <p className="mt-2 font-serif text-2xl font-semibold text-text-primary">{counts.admin}</p>
          </div>
        </div>
      </section>

      <section className="rounded-3xl border border-border-subtle bg-white shadow-sm">
        <div className="border-b border-border-subtle p-4 sm:p-5">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <div className="relative w-full max-w-md">
              <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#7a8882]" aria-hidden="true" />
              <label htmlFor="user-search" className="sr-only">Search users by name or email</label>
              <input
                id="user-search"
                type="search"
                value={query}
                onChange={(e) => handleQueryChange(e.target.value)}
                placeholder="Search by name or email..."
                className="min-h-[44px] w-full rounded-[10px] border border-border-subtle bg-white py-2.5 pr-4 pl-10 text-sm text-text-primary placeholder:text-[#97a5a0] transition-colors focus:border-brand-primary focus:outline-none"
              />
            </div>

            <div className="flex items-center gap-3">
              <label htmlFor="role-filter" className="text-sm font-medium text-text-secondary">
                Filter role
              </label>
              <select
                id="role-filter"
                value={roleFilter}
                onChange={(e) => handleRoleFilterChange(e.target.value as "all" | Role)}
                className="min-h-[44px] rounded-[10px] border border-border-subtle bg-white px-3 py-2 text-sm text-text-primary focus:border-brand-primary focus:outline-none"
              >
                <option value="all">All roles</option>
                <option value="customer">Customer</option>
                <option value="manager">Manager</option>
                <option value="admin">Admin</option>
              </select>
            </div>
          </div>

          {notice && (
            <div
              role={notice.type === "error" ? "alert" : "status"}
              className={`mt-4 rounded-xl border px-4 py-3 text-sm ${
                notice.type === "error"
                  ? "border-[#f1d2ce] bg-[#fdf5f4] text-[#a63a2f]"
                  : "border-[#cfe7d8] bg-[#f2faf6] text-[#1f6a4f]"
              }`}
            >
              {notice.text}
            </div>
          )}
        </div>

        {loading ? (
          <div className="p-6">
            <div className="space-y-3">
              {[0, 1, 2, 3].map((i) => (
                <div key={i} className="h-14 animate-pulse rounded-xl bg-surface-muted" />
              ))}
            </div>
          </div>
        ) : error ? (
          <div className="p-6">
            <div className="rounded-2xl border border-[#f1d2ce] bg-[#fdf5f4] p-5">
              <p className="text-sm font-semibold text-[#a63a2f]">Could not load users</p>
              <p className="mt-1 text-sm text-[#a63a2f]/90">{error}</p>
              <button
                type="button"
                onClick={() => void loadUsers()}
                className="mt-4 inline-flex min-h-[40px] items-center rounded-lg bg-white px-4 py-2 text-sm font-semibold text-[#12392e] ring-1 ring-[#e8c9c5] hover:bg-[#fffaf9]"
              >
                Try again
              </button>
            </div>
          </div>
        ) : filtered.length === 0 ? (
          <div className="p-10 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-surface-muted text-[#6f827a]">
              <UserCog className="h-6 w-6" aria-hidden="true" />
            </div>
            <p className="mt-4 text-sm font-semibold text-text-primary">No users found</p>
            <p className="mt-2 text-sm text-text-secondary">
              Try a different search term or role filter.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full text-left">
              <thead className="bg-[#fbfcfb]">
                <tr className="border-b border-border-subtle">
                  <th className="px-5 py-3 text-xs font-semibold tracking-[0.12em] text-[#6f827a] uppercase">User</th>
                  <th className="px-5 py-3 text-xs font-semibold tracking-[0.12em] text-[#6f827a] uppercase">Contact</th>
                  <th className="px-5 py-3 text-xs font-semibold tracking-[0.12em] text-[#6f827a] uppercase">Current role</th>
                  <th className="px-5 py-3 text-xs font-semibold tracking-[0.12em] text-[#6f827a] uppercase">Joined</th>
                  <th className="px-5 py-3 text-xs font-semibold tracking-[0.12em] text-[#6f827a] uppercase">Assign role</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((user) => (
                  <tr key={user.id} className="border-b border-border-subtle/80 align-middle last:border-b-0">
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-full bg-brand-accent text-sm font-semibold text-brand-primary">
                          {user.image ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img src={user.image} alt={user.name} className="h-full w-full object-cover" />
                          ) : (
                            (user.name || "U").charAt(0).toUpperCase()
                          )}
                        </div>
                        <div className="min-w-0">
                          <button
                            type="button"
                            onClick={() => void openUserDetails(user)}
                            className="truncate text-sm font-semibold text-text-primary transition-colors hover:text-brand-primary focus:outline-none"
                          >
                            {user.name}
                          </button>
                          <p className="truncate text-xs text-text-secondary">{user.id}</p>
                        </div>
                        <button
                          type="button"
                          onClick={() => void openUserDetails(user)}
                          aria-label={`View info for ${user.name}`}
                          title="View individual info"
                          className="ml-auto inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-border-subtle text-[#526660] transition-colors hover:bg-surface-muted hover:text-[#12392e]"
                        >
                          <Eye className="h-4 w-4" aria-hidden="true" />
                        </button>
                      </div>
                    </td>
                    <td className="px-5 py-4">
                      <p className="text-sm text-text-primary">{user.email}</p>
                      <p className="mt-1 text-xs text-text-secondary">{user.phone || "No phone"}</p>
                    </td>
                    <td className="px-5 py-4">
                      <span className={`inline-flex items-center rounded-full border px-2.5 py-1 text-xs font-semibold capitalize ${roleBadge(user.role)}`}>
                        {user.role}
                      </span>
                    </td>
                    <td className="px-5 py-4 text-sm text-text-secondary">{formatDate(user.createdAt)}</td>
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-2">
                        <label htmlFor={`role-${user.id}`} className="sr-only">Assign role for {user.name}</label>
                        <select
                          id={`role-${user.id}`}
                          value={user.role}
                          disabled={savingId === user.id}
                          onChange={(e) => requestRoleChange(user, e.target.value as Role)}
                          className="min-h-[40px] rounded-[10px] border border-border-subtle bg-white px-3 py-2 text-sm text-text-primary focus:border-brand-primary focus:outline-none disabled:cursor-not-allowed disabled:opacity-60"
                        >
                          {ROLE_OPTIONS.map((opt) => (
                            <option key={opt.value} value={opt.value}>
                              {opt.label}
                            </option>
                          ))}
                        </select>
                        {savingId === user.id && (
                          <span className="text-xs text-text-secondary">Saving...</span>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <div className="border-t border-border-subtle px-5 py-4">
          <p className="text-xs text-text-secondary">
            Showing {filtered.length} of {users.length} user{users.length === 1 ? "" : "s"}.
            {" "}Role changes take effect immediately in the database.
          </p>
        </div>
      </section>

      {/* Confirmation modal */}
      {pendingChange && (
        <div className="fixed inset-0 z-[80] flex items-center justify-center p-4" role="dialog" aria-modal="true" aria-label="Confirm role change">
          <button
            type="button"
            className="absolute inset-0 bg-[#14261f]/35"
            aria-label="Close dialog"
            onClick={() => !savingId && setPendingChange(null)}
          />
          <div className="relative w-full max-w-md rounded-3xl border border-border-subtle bg-white p-6 shadow-2xl">
            <div className="flex items-start gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#edf6f1] text-[#12392e]">
                <ShieldCheck className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <h3 className="text-lg font-semibold text-text-primary">Confirm role change</h3>
                <p className="mt-2 text-sm leading-6 text-text-secondary">
                  Change <span className="font-semibold text-text-primary">{pendingChange.user.name}</span>{" "}
                  (<span className="text-text-primary">{pendingChange.user.email}</span>) from{" "}
                  <span className="font-semibold capitalize text-text-primary">{pendingChange.user.role}</span> to{" "}
                  <span className="font-semibold capitalize text-text-primary">{pendingChange.nextRole}</span>?
                </p>
                <p className="mt-3 text-xs leading-5 text-[#7a6a58]">
                  Only admins can perform this action on the backend.
                </p>
              </div>
            </div>

            <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={() => setPendingChange(null)}
                disabled={!!savingId}
                className="inline-flex min-h-[44px] items-center justify-center rounded-[10px] border border-border-subtle px-4 py-2.5 text-sm font-semibold text-text-primary hover:bg-surface-muted disabled:opacity-60"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => void confirmRoleChange()}
                disabled={!!savingId}
                className="inline-flex min-h-[44px] items-center justify-center rounded-[10px] bg-[#a8f070] px-5 py-2.5 text-sm font-bold text-[#12392e] shadow-[0_8px_20px_rgba(17,57,46,0.12)] transition-colors hover:bg-[#96de5d] disabled:opacity-70"
              >
                {savingId ? "Updating role..." : "Confirm change"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Individual user info modal */}
      {detailsUser && (
        <div className="fixed inset-0 z-[80] flex items-center justify-center p-4" role="dialog" aria-modal="true" aria-label={`User info for ${detailsUser.name}`}>
          <button
            type="button"
            className="absolute inset-0 bg-[#14261f]/35"
            aria-label="Close dialog"
            onClick={() => setDetailsUser(null)}
          />
          <div className="relative w-full max-w-lg rounded-3xl border border-border-subtle bg-white p-6 shadow-2xl sm:p-7">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-full bg-brand-accent text-base font-semibold text-brand-primary">
                  {detailsUser.image ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={detailsUser.image} alt={detailsUser.name} className="h-full w-full object-cover" />
                  ) : (
                    (detailsUser.name || "U").charAt(0).toUpperCase()
                  )}
                </div>
                <div className="min-w-0">
                  <h3 className="truncate text-lg font-semibold text-text-primary">{detailsUser.name}</h3>
                  <p className="truncate text-xs text-text-secondary">{detailsUser.id}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setDetailsUser(null)}
                aria-label="Close user info"
                className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-[#526660] transition-colors hover:bg-surface-muted"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            {detailsLoading ? (
              <div className="mt-6 space-y-3">
                {[0, 1, 2, 3].map((i) => (
                  <div key={i} className="h-12 animate-pulse rounded-xl bg-surface-muted" />
                ))}
              </div>
            ) : detailsError ? (
              <div className="mt-6 rounded-2xl border border-[#f1d2ce] bg-[#fdf5f4] p-4 text-sm text-[#a63a2f]">
                {detailsError}
              </div>
            ) : (
              <dl className="mt-6 divide-y divide-border-subtle rounded-2xl border border-border-subtle">
                <div className="flex items-center gap-3 px-4 py-3">
                  <Mail className="h-4 w-4 shrink-0 text-[#6f827a]" aria-hidden="true" />
                  <dt className="w-20 shrink-0 text-xs font-medium text-[#6f827a]">Email</dt>
                  <dd className="min-w-0 truncate text-sm text-text-primary">{detailsUser.email || "—"}</dd>
                </div>
                <div className="flex items-center gap-3 px-4 py-3">
                  <Phone className="h-4 w-4 shrink-0 text-[#6f827a]" aria-hidden="true" />
                  <dt className="w-20 shrink-0 text-xs font-medium text-[#6f827a]">Phone</dt>
                  <dd className="min-w-0 truncate text-sm text-text-primary">{detailsUser.phone || "—"}</dd>
                </div>
                <div className="flex items-center gap-3 px-4 py-3">
                  <UserCircle2 className="h-4 w-4 shrink-0 text-[#6f827a]" aria-hidden="true" />
                  <dt className="w-20 shrink-0 text-xs font-medium text-[#6f827a]">Role</dt>
                  <dd>
                    <span className={`inline-flex items-center rounded-full border px-2.5 py-1 text-xs font-semibold capitalize ${roleBadge(detailsUser.role)}`}>
                      {detailsUser.role}
                    </span>
                  </dd>
                </div>
                <div className="flex items-center gap-3 px-4 py-3">
                  <ShieldCheck className="h-4 w-4 shrink-0 text-[#6f827a]" aria-hidden="true" />
                  <dt className="w-20 shrink-0 text-xs font-medium text-[#6f827a]">Status</dt>
                  <dd className="text-sm capitalize text-text-primary">{detailsUser.status || "active"}</dd>
                </div>
                <div className="flex items-center gap-3 px-4 py-3">
                  <CalendarDays className="h-4 w-4 shrink-0 text-[#6f827a]" aria-hidden="true" />
                  <dt className="w-20 shrink-0 text-xs font-medium text-[#6f827a]">Joined</dt>
                  <dd className="text-sm text-text-primary">{formatDateTime(detailsUser.createdAt)}</dd>
                </div>
              </dl>
            )}

            <div className="mt-6 flex justify-end">
              <button
                type="button"
                onClick={() => setDetailsUser(null)}
                className="inline-flex min-h-[44px] items-center justify-center rounded-[10px] border border-border-subtle px-4 py-2.5 text-sm font-semibold text-text-primary hover:bg-surface-muted"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
