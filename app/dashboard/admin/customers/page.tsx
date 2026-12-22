"use client";

import { useEffect, useMemo, useState } from "react";
import { Search, ShieldCheck, UserCog, Users } from "lucide-react";

type Role = "customer" | "manager" | "admin";

type ManagedUser = {
  id: string;
  name: string;
  email: string;
  image: string | null;
  role: Role;
  phone: string | null;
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

export default function AdminCustomersPage() {
  const [users, setUsers] = useState<ManagedUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [roleFilter, setRoleFilter] = useState<"all" | Role>("all");
  const [savingId, setSavingId] = useState<string | null>(null);
  const [notice, setNotice] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const [pendingChange, setPendingChange] = useState<{ user: ManagedUser; nextRole: Role } | null>(null);

  async function loadUsers() {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams();
      if (query.trim()) params.set("q", query.trim());
      if (roleFilter !== "all") params.set("role", roleFilter);
      const res = await fetch(`/api/admin/users?${params.toString()}`, { cache: "no-store" });
      const data = (await res.json()) as { users?: ManagedUser[]; error?: string };
      if (!res.ok) throw new Error(data.error || "Failed to load users.");
      setUsers(data.users || []);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load users.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadUsers();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Client-side refine for instant feedback when typing after load.
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return users.filter((u) => {
      const matchesQuery =
        !q ||
        u.name.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q);
      const matchesRole = roleFilter === "all" || u.role === roleFilter;
      return matchesQuery && matchesRole;
    });
  }, [users, query, roleFilter]);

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
      const res = await fetch(`/api/admin/users/${encodeURIComponent(user.id)}/role`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ role: nextRole }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) throw new Error(data.error || "Failed to update role.");

      setUsers((prev) => prev.map((u) => (u.id === user.id ? { ...u, role: nextRole } : u)));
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
              View registered users, search by name or email, and assign roles. Role changes are
              currently unrestricted for this implementation pass; admin-only authorization will be
              added later.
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
                onChange={(e) => setQuery(e.target.value)}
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
                onChange={(e) => setRoleFilter(e.target.value as "all" | Role)}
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
                          <p className="truncate text-sm font-semibold text-text-primary">{user.name}</p>
                          <p className="truncate text-xs text-text-secondary">{user.id}</p>
                        </div>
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
                  Note: no admin restriction is enforced in this pass. This will be tightened later.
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
    </div>
  );
}
