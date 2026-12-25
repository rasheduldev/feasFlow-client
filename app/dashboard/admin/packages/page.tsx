"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  CheckCircle2,
  Eye,
  EyeOff,
  ImageIcon,
  Loader2,
  Package,
  Pencil,
  Search,
  Trash2,
  UtensilsCrossed,
  X,
} from "lucide-react";

import { NoticeBanner } from "@/components/dashboard/booking-ui";
import { apiFetch } from "@/lib/api-client";
import { formatMoney, type MenuItem, type PaginationMeta } from "@/lib/booking-types";

type AdminPackage = {
  id: string;
  managerId: string;
  managerName: string;
  managerEmail: string;
  name: string;
  slug: string;
  description: string;
  categoryName: string;
  image: string;
  images: string[];
  pricePerPerson: number;
  minimumGuestCount: number;
  menuItems: MenuItem[];
  additionalInfo: string;
  isActive: boolean;
  createdAt: string | null;
};

type AdminPackageMeta = PaginationMeta & {
  categories: string[];
};

export default function AdminPackagesPage() {
  const [packages, setPackages] = useState<AdminPackage[]>([]);
  const [meta, setMeta] = useState<AdminPackageMeta>({
    total: 0,
    page: 1,
    limit: 15,
    totalPages: 1,
    categories: [],
  });
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("all");
  const [visibility, setVisibility] = useState<"all" | "active" | "hidden">("all");
  const [page, setPage] = useState(1);

  const [notice, setNotice] = useState<{ type: "success" | "error" | "info"; text: string } | null>(
    null,
  );
  const [viewPkg, setViewPkg] = useState<AdminPackage | null>(null);
  const [editPkg, setEditPkg] = useState<AdminPackage | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<AdminPackage | null>(null);

  const [togglingId, setTogglingId] = useState<string | null>(null);
  const [savingEdit, setSavingEdit] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const [editForm, setEditForm] = useState({
    name: "",
    categoryName: "",
    pricePerPerson: "",
    minimumGuestCount: "",
    image: "",
    description: "",
    additionalInfo: "",
    isActive: true,
  });

  const loadPackages = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      params.set("page", String(page));
      params.set("limit", "15");
      if (search.trim()) params.set("search", search.trim());
      if (category !== "all") params.set("category", category);
      if (visibility !== "all") params.set("visibility", visibility);

      const res = await apiFetch<AdminPackage[]>(`/packages/admin?${params.toString()}`);
      setPackages(res.data || []);
      if (res.meta) setMeta(res.meta as AdminPackageMeta);
    } catch (e) {
      setNotice({
        type: "error",
        text: e instanceof Error ? e.message : "Failed to load catering packages.",
      });
    } finally {
      setLoading(false);
    }
  }, [category, page, search, visibility]);

  useEffect(() => {
    void loadPackages();
  }, [loadPackages]);

  const counts = useMemo(() => {
    const visible = packages.filter((p) => p.isActive).length;
    const hidden = packages.length - visible;
    return { visible, hidden };
  }, [packages]);

  function openEdit(pkg: AdminPackage) {
    setEditPkg(pkg);
    setEditForm({
      name: pkg.name,
      categoryName: pkg.categoryName,
      pricePerPerson: String(pkg.pricePerPerson),
      minimumGuestCount: String(pkg.minimumGuestCount),
      image: pkg.image,
      description: pkg.description,
      additionalInfo: pkg.additionalInfo || "",
      isActive: pkg.isActive,
    });
  }

  async function handleToggleVisibility(pkg: AdminPackage) {
    setTogglingId(pkg.id);
    setNotice(null);
    try {
      await apiFetch(`/packages/admin/${encodeURIComponent(pkg.id)}`, {
        method: "PATCH",
        body: JSON.stringify({ isActive: !pkg.isActive }),
      });
      setNotice({
        type: "success",
        text: pkg.isActive
          ? `"${pkg.name}" is now hidden from public listings.`
          : `"${pkg.name}" is now visible on the platform.`,
      });
      await loadPackages();
    } catch (e) {
      setNotice({
        type: "error",
        text: e instanceof Error ? e.message : "Could not update package visibility.",
      });
    } finally {
      setTogglingId(null);
    }
  }

  async function handleSaveEdit(e: React.FormEvent) {
    e.preventDefault();
    if (!editPkg) return;
    setSavingEdit(true);
    setNotice(null);
    try {
      const res = await apiFetch(`/packages/admin/${encodeURIComponent(editPkg.id)}`, {
        method: "PATCH",
        body: JSON.stringify({
          name: editForm.name.trim(),
          categoryName: editForm.categoryName.trim(),
          pricePerPerson: Number(editForm.pricePerPerson),
          minimumGuestCount: Number(editForm.minimumGuestCount),
          image: editForm.image.trim(),
          description: editForm.description.trim(),
          additionalInfo: editForm.additionalInfo.trim(),
          isActive: editForm.isActive,
        }),
      });
      setEditPkg(null);
      setNotice({ type: "success", text: res.message || "Package updated successfully." });
      await loadPackages();
    } catch (e) {
      setNotice({
        type: "error",
        text: e instanceof Error ? e.message : "Could not update package.",
      });
    } finally {
      setSavingEdit(false);
    }
  }

  async function handleConfirmDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    setNotice(null);
    try {
      const res = await apiFetch(`/packages/admin/${encodeURIComponent(deleteTarget.id)}`, {
        method: "DELETE",
      });
      setDeleteTarget(null);
      setNotice({
        type: "success",
        text: res.message || "Package removed from the platform.",
      });
      await loadPackages();
    } catch (e) {
      setNotice({
        type: "error",
        text: e instanceof Error ? e.message : "Could not remove package.",
      });
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-serif text-2xl font-semibold text-text-primary">
          Manage Catering Packages
        </h2>
        <p className="mt-1 text-sm text-text-secondary">
          Review all packages across the platform, inspect menu items, manage visibility, or remove
          inappropriate listings.
        </p>
      </div>

      <NoticeBanner notice={notice} onDismiss={() => setNotice(null)} />

      <section className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-border-subtle bg-white p-5 shadow-sm">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-xs font-medium text-text-secondary">Matching Packages</p>
              <p className="mt-2.5 font-serif text-3xl font-semibold text-text-primary">
                {meta.total}
              </p>
            </div>
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#edf6f1] text-[#12392e]">
              <Package className="h-5 w-5" aria-hidden="true" />
            </span>
          </div>
        </div>

        <div className="rounded-2xl border border-border-subtle bg-white p-5 shadow-sm">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-xs font-medium text-text-secondary">Visible (Page)</p>
              <p className="mt-2.5 font-serif text-3xl font-semibold text-[#12392e]">
                {counts.visible}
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
              <p className="text-xs font-medium text-text-secondary">Hidden (Page)</p>
              <p className="mt-2.5 font-serif text-3xl font-semibold text-[#8a5a10]">
                {counts.hidden}
              </p>
            </div>
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#fff8ea] text-[#8a5a10]">
              <EyeOff className="h-5 w-5" aria-hidden="true" />
            </span>
          </div>
        </div>
      </section>

      <section className="rounded-3xl border border-border-subtle bg-white p-5 shadow-sm sm:p-6">
        <div className="grid gap-3 pb-5 sm:grid-cols-2 lg:grid-cols-4">
          <div className="relative lg:col-span-2">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6f827a]" />
            <input
              type="search"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search packages by name or category..."
              className="w-full rounded-xl border border-border-subtle bg-white py-2.5 pl-9 pr-3 text-sm text-text-primary focus:border-[#12392e] focus:outline-none"
            />
          </div>

          <select
            aria-label="Filter by category"
            value={category}
            onChange={(e) => {
              setCategory(e.target.value);
              setPage(1);
            }}
            className="rounded-xl border border-border-subtle bg-white px-3.5 py-2.5 text-sm text-text-primary focus:border-[#12392e] focus:outline-none"
          >
            <option value="all">All categories</option>
            {(meta.categories || []).map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by visibility"
            value={visibility}
            onChange={(e) => {
              setVisibility(e.target.value as "all" | "active" | "hidden");
              setPage(1);
            }}
            className="rounded-xl border border-border-subtle bg-white px-3.5 py-2.5 text-sm text-text-primary focus:border-[#12392e] focus:outline-none"
          >
            <option value="all">All visibility</option>
            <option value="active">Visible only</option>
            <option value="hidden">Hidden only</option>
          </select>
        </div>

        {loading ? (
          <div className="space-y-3">
            {[0, 1, 2, 3].map((i) => (
              <div key={i} className="h-16 animate-pulse rounded-2xl bg-[#f1f5f3]" />
            ))}
          </div>
        ) : packages.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-[#d4e2db] bg-[#fbfdfb] px-6 py-12 text-center text-sm text-text-secondary">
            No catering packages match your filters.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[920px] text-left text-sm">
              <thead>
                <tr className="border-b border-border-subtle text-xs font-semibold tracking-wider text-[#5f7a6f] uppercase">
                  <th className="py-3 pr-4">Package</th>
                  <th className="py-3 pr-4">Manager</th>
                  <th className="py-3 pr-4">Price / Guest</th>
                  <th className="py-3 pr-4">Min Guests</th>
                  <th className="py-3 pr-4">Menu</th>
                  <th className="py-3 pr-4">Visibility</th>
                  <th className="py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-subtle">
                {packages.map((pkg) => (
                  <tr key={pkg.id} className="hover:bg-[#fafcfb]">
                    <td className="py-3.5 pr-4">
                      <div className="flex items-center gap-3">
                        <div className="h-11 w-14 shrink-0 overflow-hidden rounded-xl bg-[#e8eeeb]">
                          {pkg.image ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                              src={pkg.image}
                              alt={pkg.name}
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            <div className="flex h-full items-center justify-center text-[#7a8c86]">
                              <ImageIcon className="h-4 w-4" aria-hidden="true" />
                            </div>
                          )}
                        </div>
                        <div className="min-w-0">
                          <p className="truncate font-semibold text-text-primary">{pkg.name}</p>
                          <p className="text-xs text-[#6f827a]">{pkg.categoryName}</p>
                        </div>
                      </div>
                    </td>
                    <td className="py-3.5 pr-4">
                      <p className="font-medium text-text-primary">{pkg.managerName}</p>
                      <p className="text-xs text-[#6f827a]">{pkg.managerEmail || "—"}</p>
                    </td>
                    <td className="py-3.5 pr-4 font-serif font-semibold text-[#12392e]">
                      {formatMoney(pkg.pricePerPerson)}
                    </td>
                    <td className="py-3.5 pr-4 text-text-secondary">{pkg.minimumGuestCount}</td>
                    <td className="py-3.5 pr-4 text-text-secondary">
                      {pkg.menuItems.length} item{pkg.menuItems.length === 1 ? "" : "s"}
                    </td>
                    <td className="py-3.5 pr-4">
                      <span
                        className={
                          pkg.isActive
                            ? "inline-flex items-center rounded-full border border-[#c7e4d3] bg-[#edf6f1] px-2.5 py-0.5 text-xs font-semibold text-[#12392e]"
                            : "inline-flex items-center rounded-full border border-[#f2dfb8] bg-[#fff8ea] px-2.5 py-0.5 text-xs font-semibold text-[#8a5a10]"
                        }
                      >
                        {pkg.isActive ? "Visible" : "Hidden"}
                      </span>
                    </td>
                    <td className="py-3.5 text-right">
                      <div className="inline-flex items-center justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => setViewPkg(pkg)}
                          className="inline-flex items-center gap-1 rounded-lg border border-border-subtle px-2.5 py-1.5 text-xs font-semibold text-text-primary hover:bg-[#f4f8f6]"
                        >
                          <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                          View
                        </button>
                        <button
                          type="button"
                          onClick={() => openEdit(pkg)}
                          className="inline-flex items-center gap-1 rounded-lg border border-border-subtle px-2.5 py-1.5 text-xs font-semibold text-text-primary hover:bg-[#f4f8f6]"
                        >
                          <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                          Edit
                        </button>
                        <button
                          type="button"
                          disabled={togglingId === pkg.id}
                          onClick={() => void handleToggleVisibility(pkg)}
                          className="inline-flex items-center gap-1 rounded-lg border border-border-subtle px-2.5 py-1.5 text-xs font-semibold text-text-secondary hover:bg-[#f4f8f6] disabled:opacity-50"
                        >
                          {pkg.isActive ? (
                            <>
                              <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
                              Hide
                            </>
                          ) : (
                            <>
                              <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                              Show
                            </>
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(pkg)}
                          className="inline-flex items-center gap-1 rounded-lg border border-[#f2cfca] bg-[#fdf2f0] px-2.5 py-1.5 text-xs font-semibold text-[#9b2c23] hover:bg-[#fbe5e1]"
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                          Remove
                        </button>
                      </div>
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
              Page {meta.page} of {meta.totalPages} ({meta.total} packages)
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

      {viewPkg && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0f241d]/50 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-label={viewPkg.name}
        >
          <div className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-3xl border border-border-subtle bg-white p-6 shadow-2xl sm:p-7">
            <div className="flex items-start justify-between gap-4 border-b border-border-subtle pb-4">
              <div>
                <p className="text-xs font-semibold tracking-[0.16em] text-[#5f7a6f] uppercase">
                  {viewPkg.categoryName}
                </p>
                <h3 className="mt-1 font-serif text-2xl font-semibold text-text-primary">
                  {viewPkg.name}
                </h3>
                <p className="mt-1 text-xs text-text-secondary">
                  Managed by <span className="font-semibold">{viewPkg.managerName}</span>
                </p>
              </div>
              <button
                type="button"
                onClick={() => setViewPkg(null)}
                className="rounded-lg border border-border-subtle px-3 py-1.5 text-xs font-semibold text-text-secondary hover:bg-[#f4f8f6]"
              >
                Close
              </button>
            </div>

            <div className="mt-5 space-y-5">
              <div className="grid gap-4 sm:grid-cols-3">
                <div className="rounded-2xl border border-border-subtle bg-[#fbfdfb] p-4">
                  <p className="text-xs text-text-secondary">Price per person</p>
                  <p className="mt-1 font-serif text-2xl font-semibold text-[#12392e]">
                    {formatMoney(viewPkg.pricePerPerson)}
                  </p>
                </div>
                <div className="rounded-2xl border border-border-subtle bg-[#fbfdfb] p-4">
                  <p className="text-xs text-text-secondary">Minimum guests</p>
                  <p className="mt-1 font-serif text-2xl font-semibold text-text-primary">
                    {viewPkg.minimumGuestCount}
                  </p>
                </div>
                <div className="rounded-2xl border border-border-subtle bg-[#fbfdfb] p-4">
                  <p className="text-xs text-text-secondary">Visibility</p>
                  <p className="mt-1 font-serif text-2xl font-semibold text-text-primary">
                    {viewPkg.isActive ? "Visible" : "Hidden"}
                  </p>
                </div>
              </div>

              <div className="rounded-2xl border border-border-subtle bg-[#fbfdfb] p-4 text-sm">
                <p className="text-xs font-semibold text-[#5f7a6f] uppercase">Description</p>
                <p className="mt-1.5 leading-6 text-text-secondary">{viewPkg.description}</p>
                {viewPkg.additionalInfo && (
                  <>
                    <p className="mt-4 text-xs font-semibold text-[#5f7a6f] uppercase">
                      Additional Info
                    </p>
                    <p className="mt-1.5 whitespace-pre-line text-text-secondary">
                      {viewPkg.additionalInfo}
                    </p>
                  </>
                )}
              </div>

              <div>
                <div className="flex items-center gap-2">
                  <UtensilsCrossed className="h-4 w-4 text-[#12392e]" aria-hidden="true" />
                  <p className="text-xs font-semibold tracking-wider text-[#5f7a6f] uppercase">
                    Included Menu Items ({viewPkg.menuItems.length})
                  </p>
                </div>
                <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
                  {viewPkg.menuItems.map((item, idx) => (
                    <div
                      key={`${item.name}-${idx}`}
                      className="rounded-xl border border-border-subtle bg-white p-3.5 text-sm"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-semibold text-text-primary">{item.name}</span>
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
              </div>
            </div>
          </div>
        </div>
      )}

      {editPkg && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0f241d]/50 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-label="Edit package"
        >
          <form
            onSubmit={handleSaveEdit}
            className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-3xl border border-border-subtle bg-white p-6 shadow-2xl"
          >
            <div className="flex items-start justify-between gap-4 border-b border-border-subtle pb-4">
              <div>
                <h3 className="font-serif text-xl font-semibold text-text-primary">
                  Update Package
                </h3>
                <p className="mt-0.5 text-xs text-text-secondary">
                  Moderate package details or visibility.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setEditPkg(null)}
                className="rounded-lg p-1 text-text-secondary hover:bg-[#f4f8f6]"
                aria-label="Close edit modal"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <div className="mt-4 space-y-4">
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-medium text-text-primary">
                    Package Name
                  </label>
                  <input
                    type="text"
                    required
                    minLength={3}
                    maxLength={120}
                    value={editForm.name}
                    onChange={(e) => setEditForm((f) => ({ ...f, name: e.target.value }))}
                    className="mt-1 w-full rounded-xl border border-border-subtle px-3 py-2 text-sm focus:border-[#12392e] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-text-primary">Category</label>
                  <input
                    type="text"
                    required
                    value={editForm.categoryName}
                    onChange={(e) => setEditForm((f) => ({ ...f, categoryName: e.target.value }))}
                    className="mt-1 w-full rounded-xl border border-border-subtle px-3 py-2 text-sm focus:border-[#12392e] focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-medium text-text-primary">
                    Price Per Person (BDT)
                  </label>
                  <input
                    type="number"
                    min={1}
                    step="0.01"
                    required
                    value={editForm.pricePerPerson}
                    onChange={(e) => setEditForm((f) => ({ ...f, pricePerPerson: e.target.value }))}
                    className="mt-1 w-full rounded-xl border border-border-subtle px-3 py-2 text-sm focus:border-[#12392e] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-text-primary">
                    Minimum Guests
                  </label>
                  <input
                    type="number"
                    min={1}
                    step={1}
                    required
                    value={editForm.minimumGuestCount}
                    onChange={(e) =>
                      setEditForm((f) => ({ ...f, minimumGuestCount: e.target.value }))
                    }
                    className="mt-1 w-full rounded-xl border border-border-subtle px-3 py-2 text-sm focus:border-[#12392e] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-text-primary">
                  Package Image URL
                </label>
                <input
                  type="url"
                  required
                  value={editForm.image}
                  onChange={(e) => setEditForm((f) => ({ ...f, image: e.target.value }))}
                  className="mt-1 w-full rounded-xl border border-border-subtle px-3 py-2 text-sm focus:border-[#12392e] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-text-primary">Description</label>
                <textarea
                  rows={3}
                  required
                  minLength={20}
                  value={editForm.description}
                  onChange={(e) => setEditForm((f) => ({ ...f, description: e.target.value }))}
                  className="mt-1 w-full rounded-xl border border-border-subtle px-3 py-2 text-sm focus:border-[#12392e] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-text-primary">
                  Additional Info
                </label>
                <textarea
                  rows={2}
                  value={editForm.additionalInfo}
                  onChange={(e) => setEditForm((f) => ({ ...f, additionalInfo: e.target.value }))}
                  className="mt-1 w-full rounded-xl border border-border-subtle px-3 py-2 text-sm focus:border-[#12392e] focus:outline-none"
                />
              </div>

              <label className="flex items-center gap-2 text-sm font-medium text-text-primary">
                <input
                  type="checkbox"
                  checked={editForm.isActive}
                  onChange={(e) => setEditForm((f) => ({ ...f, isActive: e.target.checked }))}
                  className="accent-[#12392e]"
                />
                Visible on public packages page
              </label>
            </div>

            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setEditPkg(null)}
                className="rounded-xl border border-border-subtle px-4 py-2 text-sm font-semibold text-text-secondary hover:bg-[#f4f8f6]"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={savingEdit}
                className="inline-flex items-center gap-2 rounded-xl bg-[#a8f070] px-4 py-2 text-sm font-bold text-[#12392e] hover:bg-[#96de5d] disabled:opacity-60"
              >
                {savingEdit && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
                Save Changes
              </button>
            </div>
          </form>
        </div>
      )}

      {deleteTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0f241d]/50 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-label="Remove package"
        >
          <div className="w-full max-w-md rounded-3xl border border-border-subtle bg-white p-6 shadow-2xl">
            <h3 className="font-serif text-xl font-semibold text-text-primary">
              Remove Catering Package?
            </h3>
            <p className="mt-2 text-sm text-text-secondary">
              Removing <span className="font-semibold text-text-primary">{deleteTarget.name}</span>{" "}
              will hide it permanently from the platform while preserving any historical booking
              records.
            </p>
            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="rounded-xl border border-border-subtle px-4 py-2 text-sm font-semibold text-text-secondary hover:bg-[#f4f8f6]"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={deleting}
                onClick={() => void handleConfirmDelete()}
                className="inline-flex items-center gap-2 rounded-xl bg-[#9b2c23] px-4 py-2 text-sm font-semibold text-white hover:bg-[#7f221a] disabled:opacity-60"
              >
                {deleting && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
                Remove Package
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
