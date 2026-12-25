"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Briefcase,
  Cake,
  CheckCircle2,
  Heart,
  Loader2,
  Package,
  Pencil,
  Plus,
  Search,
  Shapes,
  Sparkles,
  Trash2,
  Trees,
  Users,
  UtensilsCrossed,
  X,
} from "lucide-react";

import { NoticeBanner } from "@/components/dashboard/booking-ui";
import { apiFetch } from "@/lib/api-client";
import { cn } from "@/lib/utils";

type CategoryRecord = {
  id: string;
  name: string;
  slug: string;
  description: string;
  image: string;
  icon: string;
  isActive: boolean;
  packageCount: number;
  createdAt: string | null;
};

const ICON_OPTIONS = [
  { value: "utensils", label: "Catering", Icon: UtensilsCrossed },
  { value: "heart", label: "Wedding", Icon: Heart },
  { value: "briefcase", label: "Corporate", Icon: Briefcase },
  { value: "cake", label: "Birthday", Icon: Cake },
  { value: "trees", label: "Outdoor", Icon: Trees },
  { value: "users", label: "Family", Icon: Users },
  { value: "sparkles", label: "Gala / VIP", Icon: Sparkles },
] as const;

function CategoryIcon({ name, className }: { name: string; className?: string }) {
  const found = ICON_OPTIONS.find((opt) => opt.value === name) || ICON_OPTIONS[0];
  const Icon = found.Icon;
  return <Icon className={className} aria-hidden="true" />;
}

export default function AdminCategoriesPage() {
  const [categories, setCategories] = useState<CategoryRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [notice, setNotice] = useState<{ type: "success" | "error" | "info"; text: string } | null>(
    null,
  );

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<CategoryRecord | null>(null);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    name: "",
    description: "",
    image: "",
    icon: "utensils",
    isActive: true,
  });

  const [deleteTarget, setDeleteTarget] = useState<CategoryRecord | null>(null);
  const [deleting, setDeleting] = useState(false);

  const loadCategories = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (search.trim()) params.set("search", search.trim());
      const res = await apiFetch<CategoryRecord[]>(`/categories?${params.toString()}`);
      setCategories(res.data || []);
    } catch (e) {
      setNotice({
        type: "error",
        text: e instanceof Error ? e.message : "Failed to load categories.",
      });
    } finally {
      setLoading(false);
    }
  }, [search]);

  useEffect(() => {
    void loadCategories();
  }, [loadCategories]);

  const stats = useMemo(() => {
    const total = categories.length;
    const active = categories.filter((c) => c.isActive).length;
    const linkedPackages = categories.reduce((sum, c) => sum + (c.packageCount || 0), 0);
    return { total, active, linkedPackages };
  }, [categories]);

  function openCreate() {
    setEditing(null);
    setForm({
      name: "",
      description: "",
      image: "",
      icon: "utensils",
      isActive: true,
    });
    setModalOpen(true);
  }

  function openEdit(cat: CategoryRecord) {
    setEditing(cat);
    setForm({
      name: cat.name,
      description: cat.description,
      image: cat.image || "",
      icon: cat.icon || "utensils",
      isActive: cat.isActive,
    });
    setModalOpen(true);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setNotice(null);

    if (form.name.trim().length < 2) {
      setNotice({ type: "error", text: "Category name must be at least 2 characters." });
      return;
    }
    if (form.description.trim().length < 10) {
      setNotice({ type: "error", text: "Description must be at least 10 characters." });
      return;
    }

    setSaving(true);
    try {
      const payload = {
        name: form.name.trim(),
        description: form.description.trim(),
        image: form.image.trim(),
        icon: form.icon,
        isActive: form.isActive,
      };
      const res = editing
        ? await apiFetch<CategoryRecord>(`/categories/${encodeURIComponent(editing.id)}`, {
            method: "PATCH",
            body: JSON.stringify(payload),
          })
        : await apiFetch<CategoryRecord>("/categories", {
            method: "POST",
            body: JSON.stringify(payload),
          });

      setModalOpen(false);
      setNotice({
        type: "success",
        text:
          res.message ||
          (editing ? "Category updated successfully." : "Category created successfully."),
      });
      await loadCategories();
    } catch (err) {
      setNotice({
        type: "error",
        text: err instanceof Error ? err.message : "Could not save category.",
      });
    } finally {
      setSaving(false);
    }
  }

  async function handleConfirmDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    setNotice(null);
    try {
      const res = await apiFetch(`/categories/${encodeURIComponent(deleteTarget.id)}`, {
        method: "DELETE",
      });
      setDeleteTarget(null);
      setNotice({
        type: "success",
        text: res.message || "Category deleted successfully.",
      });
      await loadCategories();
    } catch (err) {
      setNotice({
        type: "error",
        text: err instanceof Error ? err.message : "Could not delete category.",
      });
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-serif text-2xl font-semibold text-text-primary">
            Manage Catering Categories
          </h2>
          <p className="mt-1 text-sm text-text-secondary">
            Create, organize, and update catering categories with descriptions, icons, and images.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-2 rounded-xl bg-[#a8f070] px-4 py-2.5 text-sm font-bold text-[#12392e] shadow-sm transition-colors hover:bg-[#96de5d]"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          Add Category
        </button>
      </div>

      <NoticeBanner notice={notice} onDismiss={() => setNotice(null)} />

      <section className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-border-subtle bg-white p-5 shadow-sm">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-xs font-medium text-text-secondary">Total Categories</p>
              <p className="mt-2.5 font-serif text-3xl font-semibold text-text-primary">
                {stats.total}
              </p>
            </div>
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#edf6f1] text-[#12392e]">
              <Shapes className="h-5 w-5" aria-hidden="true" />
            </span>
          </div>
        </div>

        <div className="rounded-2xl border border-border-subtle bg-white p-5 shadow-sm">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-xs font-medium text-text-secondary">Active Categories</p>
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
              <p className="text-xs font-medium text-text-secondary">Linked Packages</p>
              <p className="mt-2.5 font-serif text-3xl font-semibold text-text-primary">
                {stats.linkedPackages}
              </p>
            </div>
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#edf6f1] text-[#12392e]">
              <Package className="h-5 w-5" aria-hidden="true" />
            </span>
          </div>
        </div>
      </section>

      <section className="rounded-3xl border border-border-subtle bg-white p-5 shadow-sm sm:p-6">
        <div className="relative max-w-md pb-5">
          <Search className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-[#6f827a]" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search categories by name or description..."
            className="w-full rounded-xl border border-border-subtle bg-white py-2.5 pl-9 pr-3 text-sm text-text-primary focus:border-[#12392e] focus:outline-none"
          />
        </div>

        {loading ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {[0, 1, 2].map((i) => (
              <div key={i} className="h-48 animate-pulse rounded-2xl bg-[#f1f5f3]" />
            ))}
          </div>
        ) : categories.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-[#d4e2db] bg-[#fbfdfb] px-6 py-12 text-center">
            <p className="text-base font-semibold text-text-primary">No categories yet</p>
            <p className="mt-1 text-sm text-text-secondary">
              Create catering categories such as Wedding Catering, Corporate Catering, or Birthday
              Catering.
            </p>
            <button
              type="button"
              onClick={openCreate}
              className="mt-4 inline-flex items-center gap-2 rounded-xl bg-[#a8f070] px-4 py-2 text-sm font-bold text-[#12392e] hover:bg-[#96de5d]"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              Create First Category
            </button>
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {categories.map((cat) => (
              <article
                key={cat.id}
                className="flex flex-col justify-between rounded-2xl border border-border-subtle bg-[#fbfdfb] p-5 transition-all hover:border-[#cfe0d7] hover:bg-white hover:shadow-sm"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      {cat.image ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={cat.image}
                          alt={cat.name}
                          className="h-12 w-12 shrink-0 rounded-xl border border-border-subtle object-cover"
                        />
                      ) : (
                        <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#edf6f1] text-[#12392e]">
                          <CategoryIcon name={cat.icon} className="h-5 w-5" />
                        </span>
                      )}
                      <div>
                        <h3 className="font-serif text-lg font-semibold text-text-primary">
                          {cat.name}
                        </h3>
                        <p className="text-xs text-[#6f827a]">
                          {cat.packageCount} package{cat.packageCount === 1 ? "" : "s"}
                        </p>
                      </div>
                    </div>

                    <span
                      className={
                        cat.isActive
                          ? "rounded-full border border-[#c7e4d3] bg-[#edf6f1] px-2.5 py-0.5 text-[11px] font-semibold text-[#12392e]"
                          : "rounded-full border border-[#f2dfb8] bg-[#fff8ea] px-2.5 py-0.5 text-[11px] font-semibold text-[#8a5a10]"
                      }
                    >
                      {cat.isActive ? "Active" : "Inactive"}
                    </span>
                  </div>

                  <p className="mt-3 text-sm leading-6 text-text-secondary">{cat.description}</p>
                </div>

                <div className="mt-4 flex items-center justify-end gap-2 border-t border-border-subtle pt-3.5">
                  <button
                    type="button"
                    onClick={() => openEdit(cat)}
                    className="inline-flex items-center gap-1 rounded-lg border border-border-subtle bg-white px-3 py-1.5 text-xs font-semibold text-text-primary hover:bg-[#f4f8f6]"
                  >
                    <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(cat)}
                    className="inline-flex items-center gap-1 rounded-lg border border-[#f2cfca] bg-[#fdf2f0] px-3 py-1.5 text-xs font-semibold text-[#9b2c23] hover:bg-[#fbe5e1]"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    Delete
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0f241d]/50 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-label={editing ? "Edit category" : "Create category"}
        >
          <form
            onSubmit={handleSubmit}
            className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-3xl border border-border-subtle bg-white p-6 shadow-2xl"
          >
            <div className="flex items-start justify-between gap-4 border-b border-border-subtle pb-4">
              <div>
                <h3 className="font-serif text-xl font-semibold text-text-primary">
                  {editing ? "Edit Category" : "Create Catering Category"}
                </h3>
                <p className="mt-0.5 text-xs text-text-secondary">
                  Provide a clear name, description, and icon or image.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-lg p-1 text-text-secondary hover:bg-[#f4f8f6]"
                aria-label="Close modal"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <div className="mt-4 space-y-4">
              <div>
                <label htmlFor="cat-name" className="block text-sm font-medium text-text-primary">
                  Category Name
                </label>
                <input
                  id="cat-name"
                  type="text"
                  required
                  minLength={2}
                  maxLength={80}
                  value={form.name}
                  onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                  placeholder="e.g., Wedding Catering"
                  className="mt-1.5 w-full rounded-xl border border-border-subtle px-3.5 py-2.5 text-sm text-text-primary focus:border-[#12392e] focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="cat-desc" className="block text-sm font-medium text-text-primary">
                  Description
                </label>
                <textarea
                  id="cat-desc"
                  rows={3}
                  required
                  minLength={10}
                  maxLength={500}
                  value={form.description}
                  onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
                  placeholder="Describe what events and services belong in this category..."
                  className="mt-1.5 w-full rounded-xl border border-border-subtle px-3.5 py-2.5 text-sm text-text-primary focus:border-[#12392e] focus:outline-none"
                />
              </div>

              <div>
                <span className="block text-sm font-medium text-text-primary">Category Icon</span>
                <div className="mt-2 grid grid-cols-4 gap-2 sm:grid-cols-7">
                  {ICON_OPTIONS.map(({ value, label, Icon }) => (
                    <button
                      key={value}
                      type="button"
                      onClick={() => setForm((f) => ({ ...f, icon: value }))}
                      title={label}
                      className={cn(
                        "flex flex-col items-center gap-1 rounded-xl border px-2 py-2 text-[11px] font-medium transition-colors",
                        form.icon === value
                          ? "border-[#12392e] bg-[#edf6f1] text-[#12392e]"
                          : "border-border-subtle bg-white text-text-secondary hover:bg-[#f7f9f7]",
                      )}
                    >
                      <Icon className="h-4 w-4" aria-hidden="true" />
                      <span className="truncate">{label}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label htmlFor="cat-image" className="block text-sm font-medium text-text-primary">
                  Image URL (optional)
                </label>
                <input
                  id="cat-image"
                  type="url"
                  maxLength={500}
                  value={form.image}
                  onChange={(e) => setForm((f) => ({ ...f, image: e.target.value }))}
                  placeholder="https://example.com/category-banner.jpg"
                  className="mt-1.5 w-full rounded-xl border border-border-subtle px-3.5 py-2.5 text-sm text-text-primary focus:border-[#12392e] focus:outline-none"
                />
              </div>

              <label className="flex items-center gap-2 text-sm font-medium text-text-primary">
                <input
                  type="checkbox"
                  checked={form.isActive}
                  onChange={(e) => setForm((f) => ({ ...f, isActive: e.target.checked }))}
                  className="accent-[#12392e]"
                />
                Active category
              </label>
            </div>

            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-xl border border-border-subtle px-4 py-2 text-sm font-semibold text-text-secondary hover:bg-[#f4f8f6]"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-2 rounded-xl bg-[#a8f070] px-5 py-2 text-sm font-bold text-[#12392e] hover:bg-[#96de5d] disabled:opacity-60"
              >
                {saving && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
                {editing ? "Save Changes" : "Create Category"}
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
          aria-label="Delete category"
        >
          <div className="w-full max-w-md rounded-3xl border border-border-subtle bg-white p-6 shadow-2xl">
            <h3 className="font-serif text-xl font-semibold text-text-primary">
              Delete Category?
            </h3>
            <p className="mt-2 text-sm text-text-secondary">
              Are you sure you want to delete{" "}
              <span className="font-semibold text-text-primary">{deleteTarget.name}</span>? Existing
              packages and historical bookings will not be removed.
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
                Delete Category
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
