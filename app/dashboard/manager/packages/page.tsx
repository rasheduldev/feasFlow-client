"use client";

import { useEffect, useMemo, useState } from "react";
import {
  AlertCircle,
  BadgeDollarSign,
  CheckCircle2,
  ImageIcon,
  LoaderCircle,
  Package,
  Pencil,
  Plus,
  Trash2,
  UtensilsCrossed,
  X,
} from "lucide-react";

import { apiFetch } from "@/lib/api-client";

type MenuItemForm = {
  name: string;
  image: string;
  description: string;
  foodCategory: string;
};

type PackageRecord = {
  id: string;
  managerId: string;
  name: string;
  slug: string;
  description: string;
  categoryName: string;
  categoryId?: string;
  image: string;
  images: string[];
  pricePerPerson: number;
  minimumGuestCount: number;
  menuItems: MenuItemForm[];
  additionalInfo: string;
  isActive: boolean;
  isDeleted: boolean;
  createdAt: string | null;
  updatedAt: string | null;
};

type PackageFormState = {
  name: string;
  description: string;
  categoryName: string;
  image: string;
  pricePerPerson: string;
  minimumGuestCount: string;
  additionalInfo: string;
  isActive: boolean;
  menuItems: MenuItemForm[];
};

type FieldErrors = Record<string, string>;

const CATEGORY_SUGGESTIONS = [
  "Wedding",
  "Corporate",
  "Birthday",
  "Birthday Party",
  "Outdoor Event",
  "Family Gathering",
];

const EMPTY_MENU_ITEM: MenuItemForm = {
  name: "",
  image: "",
  description: "",
  foodCategory: "",
};

function emptyForm(): PackageFormState {
  return {
    name: "",
    description: "",
    categoryName: "",
    image: "",
    pricePerPerson: "",
    minimumGuestCount: "",
    additionalInfo: "",
    isActive: true,
    menuItems: [{ ...EMPTY_MENU_ITEM }],
  };
}

function formFromPackage(pkg: PackageRecord): PackageFormState {
  return {
    name: pkg.name,
    description: pkg.description,
    categoryName: pkg.categoryName || "",
    image: pkg.image,
    pricePerPerson: String(pkg.pricePerPerson),
    minimumGuestCount: String(pkg.minimumGuestCount),
    additionalInfo: pkg.additionalInfo || "",
    isActive: pkg.isActive,
    menuItems: pkg.menuItems.length
      ? pkg.menuItems.map((m) => ({
          name: m.name || "",
          image: m.image || "",
          description: m.description || "",
          foodCategory: m.foodCategory || "",
        }))
      : [{ ...EMPTY_MENU_ITEM }],
  };
}

function toPayload(form: PackageFormState, preserveImages?: string[]) {
  return {
    name: form.name.trim(),
    description: form.description.trim(),
    categoryName: form.categoryName.trim(),
    image: form.image.trim(),
    pricePerPerson: Number(form.pricePerPerson),
    minimumGuestCount: Number(form.minimumGuestCount),
    menuItems: form.menuItems.map((m) => ({
      name: m.name.trim(),
      image: m.image.trim(),
      description: m.description.trim(),
      foodCategory: m.foodCategory.trim(),
    })),
    additionalInfo: form.additionalInfo.trim(),
    isActive: form.isActive,
    ...(preserveImages && preserveImages.length > 0 ? { images: preserveImages } : {}),
  };
}

function validateForm(form: PackageFormState): FieldErrors {
  const errors: FieldErrors = {};
  const name = form.name.trim();
  const description = form.description.trim();
  const categoryName = form.categoryName.trim();
  const image = form.image.trim();
  const price = Number(form.pricePerPerson);
  const guests = Number(form.minimumGuestCount);

  if (!name) errors.name = "Package name is required.";
  else if (name.length < 3) errors.name = "Package name must be at least 3 characters.";

  if (!description) errors.description = "Description is required.";
  else if (description.length < 20) errors.description = "Description must be at least 20 characters.";

  if (!categoryName) errors.categoryName = "Category is required.";
  if (!image) errors.image = "Package image URL is required.";
  else if (!/^https?:\/\/.+/i.test(image)) errors.image = "Enter a valid image URL (http/https).";

  if (!form.pricePerPerson.trim()) errors.pricePerPerson = "Price per person is required.";
  else if (!Number.isFinite(price) || price <= 0) errors.pricePerPerson = "Price per person must be greater than 0.";

  if (!form.minimumGuestCount.trim()) errors.minimumGuestCount = "Minimum guest count is required.";
  else if (!Number.isFinite(guests) || !Number.isInteger(guests) || guests < 1)
    errors.minimumGuestCount = "Minimum guest count must be a whole number (at least 1).";

  if (form.menuItems.length === 0) {
    errors.menuItems = "At least one menu item is required.";
  } else {
    form.menuItems.forEach((item, index) => {
      if (!item.name.trim()) errors[`menuItems.${index}.name`] = "Item name is required.";
      if (!item.description.trim()) errors[`menuItems.${index}.description`] = "Short description is required.";
      if (!item.foodCategory.trim()) errors[`menuItems.${index}.foodCategory`] = "Food category is required.";
      if (item.image.trim() && !/^https?:\/\/.+/i.test(item.image.trim())) {
        errors[`menuItems.${index}.image`] = "Image must be a valid URL.";
      }
    });
  }

  return errors;
}

function formatMoney(value: number) {
  const formatted = new Intl.NumberFormat("en-US", {
    maximumFractionDigits: 2,
  }).format(value || 0);
  return `${formatted} BDT`;
}

function formatDate(value: string | null) {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" });
}

function FieldError({ message }: { message?: string }) {
  if (!message) return null;
  return <p className="mt-1.5 text-xs text-[#c0392b]">{message}</p>;
}

export default function ManagerPackagesPage() {
  const [packages, setPackages] = useState<PackageRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<PackageRecord | null>(null);
  const [form, setForm] = useState<PackageFormState>(emptyForm());
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [saving, setSaving] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState<PackageRecord | null>(null);
  const [deleting, setDeleting] = useState(false);

  async function loadPackages() {
    setLoading(true);
    setError(null);
    try {
      const res = await apiFetch<PackageRecord[]>("/packages/mine");
      setPackages(res.data || []);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load packages.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadPackages();
  }, []);

  const stats = useMemo(() => {
    const total = packages.length;
    const active = packages.filter((p) => p.isActive).length;
    const avg = total > 0 ? packages.reduce((sum, p) => sum + (Number(p.pricePerPerson) || 0), 0) / total : 0;
    return { total, active, avg };
  }, [packages]);

  function openCreate() {
    setEditing(null);
    setForm(emptyForm());
    setFieldErrors({});
    setModalOpen(true);
  }

  function openEdit(pkg: PackageRecord) {
    setEditing(pkg);
    setForm(formFromPackage(pkg));
    setFieldErrors({});
    setModalOpen(true);
  }

  function closeModal() {
    if (saving) return;
    setModalOpen(false);
    setEditing(null);
    setFieldErrors({});
  }

  function setField<K extends keyof PackageFormState>(key: K, value: PackageFormState[K]) {
    setForm((prev) => ({ ...prev, [key]: value }));
    setFieldErrors((prev) => {
      const k = key as string;
      if (!prev[k]) return prev;
      const next = { ...prev };
      delete next[k];
      return next;
    });
  }

  function updateMenuItem(index: number, key: keyof MenuItemForm, value: string) {
    setForm((prev) => ({
      ...prev,
      menuItems: prev.menuItems.map((item, i) => (i === index ? { ...item, [key]: value } : item)),
    }));
    setFieldErrors((prev) => {
      const fieldKey = `menuItems.${index}.${key}`;
      if (!prev[fieldKey]) return prev;
      const next = { ...prev };
      delete next[fieldKey];
      return next;
    });
  }

  function addMenuItem() {
    setForm((prev) => ({ ...prev, menuItems: [...prev.menuItems, { ...EMPTY_MENU_ITEM }] }));
  }

  function removeMenuItem(index: number) {
    setForm((prev) => {
      if (prev.menuItems.length === 1) return prev;
      return { ...prev, menuItems: prev.menuItems.filter((_, i) => i !== index) };
    });
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setNotice(null);

    const errors = validateForm(form);
    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) return;

    setSaving(true);
    try {
      const payload = toPayload(form, editing?.images);
      if (editing) {
        const res = await apiFetch<PackageRecord>(`/packages/${encodeURIComponent(editing.id)}`, {
          method: "PATCH",
          body: JSON.stringify(payload),
        });
        const updated = (res.data as PackageRecord | undefined) || null;
        setPackages((prev) =>
          prev.map((p) => (p.id === editing.id ? { ...p, ...payload, ...(updated || {}), id: editing.id } : p)),
        );
        setNotice({ type: "success", text: `"${payload.name}" was updated successfully.` });
      } else {
        const res = await apiFetch<PackageRecord>("/packages", {
          method: "POST",
          body: JSON.stringify(payload),
        });
        if (res.data) {
          setPackages((prev) => [res.data as PackageRecord, ...prev]);
        } else {
          await loadPackages();
        }
        setNotice({ type: "success", text: `"${payload.name}" was created successfully.` });
      }
      setModalOpen(false);
      setEditing(null);
      setForm(emptyForm());
    } catch (err) {
      setNotice({ type: "error", text: err instanceof Error ? err.message : "Failed to save package." });
    } finally {
      setSaving(false);
    }
  }

  async function confirmDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    setNotice(null);
    try {
      await apiFetch(`/packages/${encodeURIComponent(deleteTarget.id)}`, { method: "DELETE" });
      setPackages((prev) => prev.filter((p) => p.id !== deleteTarget.id));
      setNotice({ type: "success", text: `"${deleteTarget.name}" was deleted.` });
      setDeleteTarget(null);
    } catch (err) {
      setNotice({ type: "error", text: err instanceof Error ? err.message : "Failed to delete package." });
    } finally {
      setDeleting(false);
    }
  }

  const inputClass =
    "min-h-[44px] w-full rounded-xl border border-border-subtle bg-white px-3.5 py-2.5 text-sm text-text-primary outline-none transition focus:border-[#8fbda8] focus:ring-2 focus:ring-[#dcefe6]";
  const labelClass = "block text-sm font-medium text-text-primary";

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold tracking-[0.18em] text-brand-primary/70 uppercase">Catering Management</p>
          <h2 className="mt-2 font-serif text-2xl font-semibold tracking-tight text-text-primary sm:text-3xl">
            My Catering Packages
          </h2>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-text-secondary">
            Create and manage the catering packages customers can browse and book. Menu items are managed inside each package.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex min-h-[44px] items-center justify-center gap-2 self-start rounded-[10px] bg-[#a8f070] px-5 py-2.5 text-sm font-bold text-[#12392e] shadow-[0_8px_20px_rgba(17,57,46,0.12)] transition-colors hover:bg-[#96de5d]"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          Create package
        </button>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-border-subtle bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between gap-3">
            <p className="text-sm font-medium text-text-secondary">Total packages</p>
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#edf6f1] text-[#12392e]">
              <Package className="h-4 w-4" aria-hidden="true" />
            </span>
          </div>
          <p className="mt-3 text-2xl font-semibold text-text-primary">{stats.total}</p>
        </div>
        <div className="rounded-2xl border border-border-subtle bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between gap-3">
            <p className="text-sm font-medium text-text-secondary">Active packages</p>
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#f3f8ee] text-[#4d7a2f]">
              <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
            </span>
          </div>
          <p className="mt-3 text-2xl font-semibold text-text-primary">{stats.active}</p>
        </div>
        <div className="rounded-2xl border border-border-subtle bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between gap-3">
            <p className="text-sm font-medium text-text-secondary">Avg. price / person</p>
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#fff8ea] text-[#8a5a10]">
              <BadgeDollarSign className="h-4 w-4" aria-hidden="true" />
            </span>
          </div>
          <p className="mt-3 text-2xl font-semibold text-text-primary">{stats.total ? formatMoney(stats.avg) : "—"}</p>
        </div>
      </div>

      {notice && (
        <div
          role="status"
          className={`rounded-2xl border px-4 py-3 text-sm ${
            notice.type === "success"
              ? "border-[#d7e8df] bg-[#f4fbf7] text-[#1f5a43]"
              : "border-[#f1d2ce] bg-[#fdf5f4] text-[#a63a2f]"
          }`}
        >
          {notice.text}
        </div>
      )}

      <div className="rounded-3xl border border-border-subtle bg-white shadow-sm">
        <div className="border-b border-border-subtle px-5 py-5 sm:px-6">
          <h3 className="text-base font-semibold text-text-primary">Your packages</h3>
          <p className="mt-1 text-sm text-text-secondary">
            Packages with existing bookings cannot be deleted in a way that affects historical booking records.
          </p>
        </div>

        {loading ? (
          <div className="p-6">
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              {[0, 1, 2].map((i) => (
                <div key={i} className="overflow-hidden rounded-2xl border border-border-subtle">
                  <div className="h-40 animate-pulse bg-surface-muted" />
                  <div className="space-y-3 p-4">
                    <div className="h-4 w-2/3 animate-pulse rounded bg-surface-muted" />
                    <div className="h-3 w-full animate-pulse rounded bg-surface-muted" />
                    <div className="h-3 w-1/2 animate-pulse rounded bg-surface-muted" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : error ? (
          <div className="p-6">
            <div className="rounded-2xl border border-[#f1d2ce] bg-[#fdf5f4] p-5 text-sm text-[#a63a2f]">
              <p className="font-medium">Could not load packages</p>
              <p className="mt-1">{error}</p>
              <button
                type="button"
                onClick={() => void loadPackages()}
                className="mt-4 inline-flex min-h-[40px] items-center rounded-[10px] border border-[#e7c9c5] px-4 py-2 text-sm font-semibold text-[#8f3027] hover:bg-white"
              >
                Try again
              </button>
            </div>
          </div>
        ) : packages.length === 0 ? (
          <div className="px-6 py-14 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#edf6f1] text-[#12392e]">
              <Package className="h-7 w-7" aria-hidden="true" />
            </div>
            <p className="mt-4 text-base font-semibold text-text-primary">No packages yet</p>
            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-text-secondary">
              Create your first catering package so customers can see what you offer and submit booking requests.
            </p>
            <button
              type="button"
              onClick={openCreate}
              className="mt-6 inline-flex min-h-[44px] items-center justify-center gap-2 rounded-[10px] bg-[#a8f070] px-5 py-2.5 text-sm font-bold text-[#12392e] hover:bg-[#96de5d]"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              Create your first package
            </button>
          </div>
        ) : (
          <div className="p-5 sm:p-6">
            <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
              {packages.map((pkg) => (
                <article key={pkg.id} className="flex flex-col overflow-hidden rounded-2xl border border-border-subtle bg-white">
                  <div className="relative h-44 bg-[#eef4f1]">
                    {pkg.image ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={pkg.image} alt={pkg.name} className="h-full w-full object-cover" />
                    ) : (
                      <div className="flex h-full items-center justify-center text-[#7a8c86]">
                        <ImageIcon className="h-10 w-10" aria-hidden="true" />
                      </div>
                    )}
                    <div className="absolute left-3 top-3 flex flex-wrap gap-2">
                      <span className="inline-flex items-center rounded-full bg-white/95 px-2.5 py-1 text-[11px] font-semibold text-[#12392e] shadow-sm">
                        {pkg.categoryName || "Uncategorized"}
                      </span>
                      <span
                        className={`inline-flex items-center rounded-full px-2.5 py-1 text-[11px] font-semibold shadow-sm ${
                          pkg.isActive ? "bg-[#ecf8e7] text-[#3f6a24]" : "bg-[#f6f2ef] text-[#7a5a52]"
                        }`}
                      >
                        {pkg.isActive ? "Active" : "Inactive"}
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-1 flex-col p-4">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <h4 className="truncate text-base font-semibold text-text-primary">{pkg.name}</h4>
                        <p className="mt-1 text-xs text-text-secondary">Updated {formatDate(pkg.updatedAt || pkg.createdAt)}</p>
                      </div>
                    </div>

                    <p className="mt-3 line-clamp-2 text-sm leading-6 text-text-secondary">{pkg.description}</p>

                    <dl className="mt-4 grid grid-cols-2 gap-3 text-sm">
                      <div className="rounded-xl bg-surface-muted px-3 py-2">
                        <dt className="text-[11px] font-medium uppercase tracking-wide text-[#6f827a]">Price / person</dt>
                        <dd className="mt-1 font-semibold text-text-primary">{formatMoney(pkg.pricePerPerson)}</dd>
                      </div>
                      <div className="rounded-xl bg-surface-muted px-3 py-2">
                        <dt className="text-[11px] font-medium uppercase tracking-wide text-[#6f827a]">Min. guests</dt>
                        <dd className="mt-1 font-semibold text-text-primary">{pkg.minimumGuestCount}</dd>
                      </div>
                    </dl>

                    <div className="mt-4 flex items-center gap-2 text-xs text-text-secondary">
                      <UtensilsCrossed className="h-4 w-4 text-[#6f827a]" aria-hidden="true" />
                      <span>{pkg.menuItems.length} menu item{pkg.menuItems.length === 1 ? "" : "s"}</span>
                    </div>

                    <div className="mt-5 flex items-center gap-2 border-t border-border-subtle pt-4">
                      <button
                        type="button"
                        onClick={() => openEdit(pkg)}
                        className="inline-flex min-h-[40px] flex-1 items-center justify-center gap-2 rounded-[10px] border border-border-subtle px-3 py-2 text-sm font-semibold text-text-primary transition-colors hover:bg-surface-muted"
                      >
                        <Pencil className="h-4 w-4" aria-hidden="true" />
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(pkg)}
                        className="inline-flex min-h-[40px] items-center justify-center gap-2 rounded-[10px] border border-[#ecdedd] px-3 py-2 text-sm font-semibold text-[#a63a2f] transition-colors hover:bg-[#fdf5f4]"
                      >
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                        Delete
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Create / Edit modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-[80] flex items-center justify-center p-4" role="dialog" aria-modal="true" aria-label={editing ? "Edit package" : "Create package"}>
          <button type="button" className="absolute inset-0 bg-[#14261f]/35" aria-label="Close dialog" onClick={closeModal} />
          <div className="relative flex max-h-[calc(100vh-2rem)] w-full max-w-4xl flex-col overflow-hidden rounded-3xl border border-border-subtle bg-white shadow-2xl">
            <div className="flex items-start justify-between gap-4 border-b border-border-subtle px-6 py-5">
              <div>
                <p className="text-xs font-semibold tracking-[0.16em] text-brand-primary/70 uppercase">
                  {editing ? "Update package" : "New package"}
                </p>
                <h3 className="mt-1 text-xl font-semibold text-text-primary">
                  {editing ? "Edit catering package" : "Create a catering package"}
                </h3>
                <p className="mt-1 text-sm text-text-secondary">
                  All fields marked * are required. Menu items are created inside this package.
                </p>
              </div>
              <button
                type="button"
                onClick={closeModal}
                aria-label="Close form"
                className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-[#526660] transition-colors hover:bg-surface-muted"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="overflow-y-auto px-6 py-6">
              <div className="grid gap-5 md:grid-cols-2">
                <div className="md:col-span-2">
                  <label htmlFor="pkg-name" className={labelClass}>Package name <span className="text-[#c0392b]">*</span></label>
                  <input id="pkg-name" className={inputClass} value={form.name} onChange={(e) => setField("name", e.target.value)} placeholder="e.g. Royal Wedding Feast" maxLength={120} />
                  <FieldError message={fieldErrors.name} />
                </div>

                <div className="md:col-span-2">
                  <label htmlFor="pkg-description" className={labelClass}>Description <span className="text-[#c0392b]">*</span></label>
                  <textarea
                    id="pkg-description"
                    className={`${inputClass} min-h-[110px] resize-y`}
                    value={form.description}
                    onChange={(e) => setField("description", e.target.value)}
                    placeholder="Describe what makes this package special, what occasions it suits, and what customers can expect."
                    maxLength={2000}
                  />
                  <FieldError message={fieldErrors.description} />
                </div>

                <div>
                  <label htmlFor="pkg-category" className={labelClass}>Category <span className="text-[#c0392b]">*</span></label>
                  <input
                    id="pkg-category"
                    list="package-category-suggestions"
                    className={inputClass}
                    value={form.categoryName}
                    onChange={(e) => setField("categoryName", e.target.value)}
                    placeholder="Choose or type a category"
                    maxLength={60}
                  />
                  <datalist id="package-category-suggestions">
                    {Array.from(new Set([...CATEGORY_SUGGESTIONS, ...packages.map((p) => p.categoryName).filter(Boolean)])).map((c) => (
                      <option key={c} value={c} />
                    ))}
                  </datalist>
                  <FieldError message={fieldErrors.categoryName} />
                </div>

                <div>
                  <label htmlFor="pkg-image" className={labelClass}>Package image URL <span className="text-[#c0392b]">*</span></label>
                  <input id="pkg-image" className={inputClass} value={form.image} onChange={(e) => setField("image", e.target.value)} placeholder="https://..." />
                  <FieldError message={fieldErrors.image} />
                </div>

                <div>
                  <label htmlFor="pkg-price" className={labelClass}>Price per person (BDT) <span className="text-[#c0392b]">*</span></label>
                  <input id="pkg-price" type="number" min="1" step="0.01" className={inputClass} value={form.pricePerPerson} onChange={(e) => setField("pricePerPerson", e.target.value)} placeholder="e.g. 500" />
                  <FieldError message={fieldErrors.pricePerPerson} />
                </div>

                <div>
                  <label htmlFor="pkg-min-guests" className={labelClass}>Minimum guest count <span className="text-[#c0392b]">*</span></label>
                  <input id="pkg-min-guests" type="number" min="1" step="1" className={inputClass} value={form.minimumGuestCount} onChange={(e) => setField("minimumGuestCount", e.target.value)} placeholder="e.g. 20" />
                  <FieldError message={fieldErrors.minimumGuestCount} />
                </div>

                <div className="md:col-span-2">
                  <label htmlFor="pkg-additional" className={labelClass}>Additional info <span className="font-normal text-text-secondary">(optional)</span></label>
                  <textarea
                    id="pkg-additional"
                    className={`${inputClass} min-h-[90px] resize-y`}
                    value={form.additionalInfo}
                    onChange={(e) => setField("additionalInfo", e.target.value)}
                    placeholder="Delivery notes, setup details, serving style, customization notes, etc."
                    maxLength={2000}
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="inline-flex min-h-[44px] cursor-pointer items-center gap-3 text-sm text-text-primary">
                    <input
                      type="checkbox"
                      checked={form.isActive}
                      onChange={(e) => setField("isActive", e.target.checked)}
                      className="h-4 w-4 rounded border-border-subtle text-[#12392e] focus:ring-[#a8f070]"
                    />
                    <span>
                      <span className="font-medium">Package is active</span>
                      <span className="block text-xs text-text-secondary">Active packages can be shown to customers on the platform.</span>
                    </span>
                  </label>
                </div>
              </div>

              <div className="mt-8 border-t border-border-subtle pt-6">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                  <div>
                    <h4 className="text-base font-semibold text-text-primary">Included menu items <span className="text-[#c0392b]">*</span></h4>
                    <p className="mt-1 text-sm text-text-secondary">
                      Add every food item included in this package. Customers see these details before booking.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={addMenuItem}
                    className="inline-flex min-h-[40px] items-center justify-center gap-2 self-start rounded-[10px] border border-border-subtle px-4 py-2 text-sm font-semibold text-text-primary hover:bg-surface-muted"
                  >
                    <Plus className="h-4 w-4" aria-hidden="true" />
                    Add menu item
                  </button>
                </div>
                <FieldError message={fieldErrors.menuItems} />

                <div className="mt-4 space-y-4">
                  {form.menuItems.map((item, index) => (
                    <div key={index} className="rounded-2xl border border-border-subtle bg-[#fbfdfb] p-4 sm:p-5">
                      <div className="flex items-center justify-between gap-3">
                        <p className="text-sm font-semibold text-text-primary">Menu item {index + 1}</p>
                        <button
                          type="button"
                          onClick={() => removeMenuItem(index)}
                          disabled={form.menuItems.length === 1}
                          className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg px-2.5 text-xs font-semibold text-[#a63a2f] transition-colors hover:bg-[#fdf5f4] disabled:cursor-not-allowed disabled:opacity-40"
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                          Remove
                        </button>
                      </div>

                      <div className="mt-4 grid gap-4 md:grid-cols-2">
                        <div>
                          <label htmlFor={`menu-name-${index}`} className={labelClass}>Item name <span className="text-[#c0392b]">*</span></label>
                          <input id={`menu-name-${index}`} className={inputClass} value={item.name} onChange={(e) => updateMenuItem(index, "name", e.target.value)} placeholder="e.g. Chicken Biryani" maxLength={100} />
                          <FieldError message={fieldErrors[`menuItems.${index}.name`]} />
                        </div>
                        <div>
                          <label htmlFor={`menu-category-${index}`} className={labelClass}>Food category <span className="text-[#c0392b]">*</span></label>
                          <input id={`menu-category-${index}`} className={inputClass} value={item.foodCategory} onChange={(e) => updateMenuItem(index, "foodCategory", e.target.value)} placeholder="e.g. Main Course, Dessert, Beverage" maxLength={60} />
                          <FieldError message={fieldErrors[`menuItems.${index}.foodCategory`]} />
                        </div>
                        <div className="md:col-span-2">
                          <label htmlFor={`menu-desc-${index}`} className={labelClass}>Short description <span className="text-[#c0392b]">*</span></label>
                          <input id={`menu-desc-${index}`} className={inputClass} value={item.description} onChange={(e) => updateMenuItem(index, "description", e.target.value)} placeholder="Briefly describe this item" maxLength={200} />
                          <FieldError message={fieldErrors[`menuItems.${index}.description`]} />
                        </div>
                        <div className="md:col-span-2">
                          <label htmlFor={`menu-image-${index}`} className={labelClass}>Image URL <span className="font-normal text-text-secondary">(optional)</span></label>
                          <input id={`menu-image-${index}`} className={inputClass} value={item.image} onChange={(e) => updateMenuItem(index, "image", e.target.value)} placeholder="https://..." />
                          <FieldError message={fieldErrors[`menuItems.${index}.image`]} />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {Object.keys(fieldErrors).length > 0 && (
                <div className="mt-6 flex items-start gap-2 rounded-xl border border-[#f1d2ce] bg-[#fdf5f4] px-4 py-3 text-sm text-[#a63a2f]">
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                  <p>Please fix the highlighted fields before saving.</p>
                </div>
              )}

              <div className="mt-6 flex flex-col-reverse gap-3 border-t border-border-subtle pt-6 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={closeModal}
                  disabled={saving}
                  className="inline-flex min-h-[44px] items-center justify-center rounded-[10px] border border-border-subtle px-4 py-2.5 text-sm font-semibold text-text-primary hover:bg-surface-muted disabled:opacity-60"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-[10px] bg-[#a8f070] px-5 py-2.5 text-sm font-bold text-[#12392e] shadow-[0_8px_20px_rgba(17,57,46,0.12)] transition-colors hover:bg-[#96de5d] disabled:opacity-70"
                >
                  {saving && <LoaderCircle className="h-4 w-4 animate-spin" aria-hidden="true" />}
                  {saving ? (editing ? "Saving changes..." : "Creating package...") : editing ? "Save changes" : "Create package"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete confirmation */}
      {deleteTarget && (
        <div className="fixed inset-0 z-[80] flex items-center justify-center p-4" role="dialog" aria-modal="true" aria-label="Delete package">
          <button type="button" className="absolute inset-0 bg-[#14261f]/35" aria-label="Close dialog" onClick={() => !deleting && setDeleteTarget(null)} />
          <div className="relative w-full max-w-lg rounded-3xl border border-border-subtle bg-white p-6 shadow-2xl sm:p-7">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#fdf1ef] text-[#c0392b]">
              <Trash2 className="h-6 w-6" aria-hidden="true" />
            </div>
            <h3 className="mt-4 text-xl font-semibold text-text-primary">Delete package</h3>
            <p className="mt-2 text-sm leading-6 text-text-secondary">
              Are you sure you want to delete <span className="font-semibold text-text-primary">{deleteTarget.name}</span>? This action removes it from your package list. Packages with existing bookings cannot be deleted.
            </p>
            <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                disabled={deleting}
                className="inline-flex min-h-[44px] items-center justify-center rounded-[10px] border border-border-subtle px-4 py-2.5 text-sm font-semibold text-text-primary hover:bg-surface-muted disabled:opacity-60"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => void confirmDelete()}
                disabled={deleting}
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-[10px] bg-[#c0392b] px-5 py-2.5 text-sm font-bold text-white transition-colors hover:bg-[#a93226] disabled:opacity-70"
              >
                {deleting && <LoaderCircle className="h-4 w-4 animate-spin" aria-hidden="true" />}
                {deleting ? "Deleting..." : "Delete package"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
