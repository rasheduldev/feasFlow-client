"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Building2,
  CalendarDays,
  Loader2,
  Mail,
  MapPin,
  Phone,
  Save,
  ShieldCheck,
  UserCircle2,
} from "lucide-react";

import { NoticeBanner } from "@/components/dashboard/booking-ui";
import { apiFetch } from "@/lib/api-client";
import { authClient } from "@/lib/auth-client";
import { formatShortDate } from "@/lib/booking-types";
import type { DashboardRole } from "@/lib/dashboard-nav";

type UserProfile = {
  id: string;
  name: string;
  email: string;
  image: string | null;
  role: DashboardRole;
  phone: string | null;
  address: string | null;
  businessName: string | null;
  businessDescription: string | null;
  businessPhone: string | null;
  businessAddress: string | null;
  businessImage: string | null;
  status: string;
  createdAt: string | null;
};

const ROLE_LABELS: Record<DashboardRole, string> = {
  customer: "Customer",
  manager: "Catering Manager",
  admin: "Administrator",
};

export function ProfileEditor({ expectedRole }: { expectedRole: DashboardRole }) {
  const router = useRouter();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState<{ type: "success" | "error" | "info"; text: string } | null>(
    null,
  );

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [image, setImage] = useState("");
  const [address, setAddress] = useState("");

  const [businessName, setBusinessName] = useState("");
  const [businessPhone, setBusinessPhone] = useState("");
  const [businessAddress, setBusinessAddress] = useState("");
  const [businessImage, setBusinessImage] = useState("");
  const [businessDescription, setBusinessDescription] = useState("");

  const populateForm = useCallback((u: UserProfile) => {
    setProfile(u);
    setName(u.name || "");
    setPhone(u.phone || "");
    setImage(u.image || "");
    setAddress(u.address || "");
    setBusinessName(u.businessName || "");
    setBusinessPhone(u.businessPhone || "");
    setBusinessAddress(u.businessAddress || "");
    setBusinessImage(u.businessImage || "");
    setBusinessDescription(u.businessDescription || "");
  }, []);

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      setNotice(null);
      try {
        const res = await apiFetch<UserProfile>("/users/me");
        if (!active) return;
        if (res.data) populateForm(res.data);
      } catch (e) {
        if (!active) return;
        setNotice({
          type: "error",
          text: e instanceof Error ? e.message : "Failed to load profile.",
        });
      } finally {
        if (active) setLoading(false);
      }
    }
    void load();
    return () => {
      active = false;
    };
  }, [populateForm]);

  const activeRole = profile?.role || expectedRole;
  const isManager = activeRole === "manager";

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setNotice(null);

    if (name.trim().length < 2) {
      setNotice({ type: "error", text: "Name must be at least 2 characters." });
      return;
    }

    setSaving(true);
    try {
      const payload: Record<string, string> = {
        name: name.trim(),
        phone: phone.trim(),
        image: image.trim(),
        address: address.trim(),
      };

      if (isManager) {
        payload.businessName = businessName.trim();
        payload.businessPhone = businessPhone.trim();
        payload.businessAddress = businessAddress.trim();
        payload.businessImage = businessImage.trim();
        payload.businessDescription = businessDescription.trim();
      }

      const res = await apiFetch<UserProfile>("/users/me", {
        method: "PATCH",
        body: JSON.stringify(payload),
      });

      if (res.data) {
        populateForm(res.data);
      }

      // Keep BetterAuth client session in sync for navbar/sidebar display.
      try {
        await authClient.updateUser({
          name: name.trim(),
          image: image.trim() || undefined,
        });
      } catch {
        // Best-effort sync; backend MongoDB record is already updated.
      }

      router.refresh();
      setNotice({
        type: "success",
        text: res.message || "Profile updated successfully.",
      });
    } catch (err) {
      setNotice({
        type: "error",
        text: err instanceof Error ? err.message : "Could not update profile.",
      });
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="h-36 animate-pulse rounded-3xl bg-[#e8eeeb]" />
        <div className="h-72 animate-pulse rounded-3xl bg-[#e8eeeb]" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <section className="rounded-3xl border border-border-subtle bg-white p-6 shadow-sm sm:p-8">
        <div className="flex flex-wrap items-center gap-5">
          <div className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-border-subtle bg-[#edf6f1] text-[#12392e]">
            {image.trim() ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={image.trim()}
                alt={name || "Profile avatar"}
                className="h-full w-full object-cover"
              />
            ) : (
              <UserCircle2 className="h-10 w-10" aria-hidden="true" />
            )}
          </div>

          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1 rounded-full border border-[#d7e8df] bg-[#edf6f1] px-2.5 py-0.5 text-xs font-semibold text-[#12392e]">
                <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                {ROLE_LABELS[activeRole]}
              </span>
              <span className="inline-flex items-center rounded-full border border-border-subtle bg-[#f7f9f7] px-2.5 py-0.5 text-xs font-medium text-text-secondary capitalize">
                {profile?.status || "active"}
              </span>
            </div>

            <h2 className="mt-2 truncate font-serif text-2xl font-semibold text-text-primary">
              {profile?.name || "Account Profile"}
            </h2>

            <div className="mt-1.5 flex flex-wrap items-center gap-x-5 gap-y-1 text-xs text-text-secondary">
              <span className="inline-flex items-center gap-1.5">
                <Mail className="h-3.5 w-3.5 text-[#5f7a6f]" aria-hidden="true" />
                {profile?.email || "—"}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CalendarDays className="h-3.5 w-3.5 text-[#5f7a6f]" aria-hidden="true" />
                Joined {formatShortDate(profile?.createdAt)}
              </span>
            </div>
          </div>
        </div>
      </section>

      <NoticeBanner notice={notice} onDismiss={() => setNotice(null)} />

      <form onSubmit={handleSubmit} className="space-y-6">
        <section className="rounded-3xl border border-border-subtle bg-white p-6 shadow-sm sm:p-8">
          <div className="border-b border-border-subtle pb-4">
            <h3 className="font-serif text-xl font-semibold text-text-primary">
              Personal &amp; Account Information
            </h3>
            <p className="mt-1 text-sm text-text-secondary">
              Update your display name, contact number, address, and profile photo URL.
            </p>
          </div>

          <div className="mt-5 grid gap-5 sm:grid-cols-2">
            <div>
              <label htmlFor="profile-name" className="block text-sm font-medium text-text-primary">
                Full Name
              </label>
              <input
                id="profile-name"
                type="text"
                required
                minLength={2}
                maxLength={100}
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-border-subtle bg-white px-3.5 py-2.5 text-sm text-text-primary focus:border-[#12392e] focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="profile-email" className="block text-sm font-medium text-text-primary">
                Email Address
              </label>
              <input
                id="profile-email"
                type="email"
                value={profile?.email || ""}
                disabled
                className="mt-1.5 w-full cursor-not-allowed rounded-xl border border-border-subtle bg-[#f4f7f5] px-3.5 py-2.5 text-sm text-text-secondary"
              />
            </div>

            <div>
              <label htmlFor="profile-phone" className="block text-sm font-medium text-text-primary">
                Contact Number
              </label>
              <div className="relative mt-1.5">
                <Phone className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6f827a]" />
                <input
                  id="profile-phone"
                  type="tel"
                  maxLength={30}
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+1 (555) 234-5678"
                  className="w-full rounded-xl border border-border-subtle bg-white py-2.5 pl-9 pr-3.5 text-sm text-text-primary focus:border-[#12392e] focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label htmlFor="profile-image" className="block text-sm font-medium text-text-primary">
                Profile Image URL
              </label>
              <input
                id="profile-image"
                type="url"
                maxLength={500}
                value={image}
                onChange={(e) => setImage(e.target.value)}
                placeholder="https://example.com/avatar.jpg"
                className="mt-1.5 w-full rounded-xl border border-border-subtle bg-white px-3.5 py-2.5 text-sm text-text-primary focus:border-[#12392e] focus:outline-none"
              />
            </div>

            <div className="sm:col-span-2">
              <label
                htmlFor="profile-address"
                className="block text-sm font-medium text-text-primary"
              >
                Address
              </label>
              <div className="relative mt-1.5">
                <MapPin className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6f827a]" />
                <input
                  id="profile-address"
                  type="text"
                  maxLength={300}
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="Street, city, and postal code"
                  className="w-full rounded-xl border border-border-subtle bg-white py-2.5 pl-9 pr-3.5 text-sm text-text-primary focus:border-[#12392e] focus:outline-none"
                />
              </div>
            </div>
          </div>
        </section>

        {isManager && (
          <section className="rounded-3xl border border-border-subtle bg-white p-6 shadow-sm sm:p-8">
            <div className="flex items-start gap-3 border-b border-border-subtle pb-4">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#edf6f1] text-[#12392e]">
                <Building2 className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <h3 className="font-serif text-xl font-semibold text-text-primary">
                  Catering Business Details
                </h3>
                <p className="mt-0.5 text-sm text-text-secondary">
                  Manage your catering business name, description, contact info, address, and cover
                  image.
                </p>
              </div>
            </div>

            <div className="mt-5 grid gap-5 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="business-name"
                  className="block text-sm font-medium text-text-primary"
                >
                  Business Name
                </label>
                <input
                  id="business-name"
                  type="text"
                  maxLength={120}
                  value={businessName}
                  onChange={(e) => setBusinessName(e.target.value)}
                  placeholder="e.g., Saffron & Sage Catering"
                  className="mt-1.5 w-full rounded-xl border border-border-subtle bg-white px-3.5 py-2.5 text-sm text-text-primary focus:border-[#12392e] focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="business-phone"
                  className="block text-sm font-medium text-text-primary"
                >
                  Business Contact Number
                </label>
                <input
                  id="business-phone"
                  type="tel"
                  maxLength={30}
                  value={businessPhone}
                  onChange={(e) => setBusinessPhone(e.target.value)}
                  placeholder="+1 (555) 987-6543"
                  className="mt-1.5 w-full rounded-xl border border-border-subtle bg-white px-3.5 py-2.5 text-sm text-text-primary focus:border-[#12392e] focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="business-address"
                  className="block text-sm font-medium text-text-primary"
                >
                  Business Address
                </label>
                <input
                  id="business-address"
                  type="text"
                  maxLength={300}
                  value={businessAddress}
                  onChange={(e) => setBusinessAddress(e.target.value)}
                  placeholder="Kitchen / office address"
                  className="mt-1.5 w-full rounded-xl border border-border-subtle bg-white px-3.5 py-2.5 text-sm text-text-primary focus:border-[#12392e] focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="business-image"
                  className="block text-sm font-medium text-text-primary"
                >
                  Business Image URL
                </label>
                <input
                  id="business-image"
                  type="url"
                  maxLength={500}
                  value={businessImage}
                  onChange={(e) => setBusinessImage(e.target.value)}
                  placeholder="https://example.com/catering-brand.jpg"
                  className="mt-1.5 w-full rounded-xl border border-border-subtle bg-white px-3.5 py-2.5 text-sm text-text-primary focus:border-[#12392e] focus:outline-none"
                />
              </div>

              <div className="sm:col-span-2">
                <label
                  htmlFor="business-description"
                  className="block text-sm font-medium text-text-primary"
                >
                  Business Description
                </label>
                <textarea
                  id="business-description"
                  rows={3}
                  maxLength={1000}
                  value={businessDescription}
                  onChange={(e) => setBusinessDescription(e.target.value)}
                  placeholder="Describe your catering specialties, service areas, and culinary style..."
                  className="mt-1.5 w-full rounded-xl border border-border-subtle bg-white px-3.5 py-2.5 text-sm text-text-primary focus:border-[#12392e] focus:outline-none"
                />
              </div>

              {businessImage.trim() && (
                <div className="sm:col-span-2">
                  <p className="mb-2 text-xs font-medium text-text-secondary">
                    Business Image Preview
                  </p>
                  <div className="h-40 w-full max-w-sm overflow-hidden rounded-2xl border border-border-subtle bg-[#f4f8f6]">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={businessImage.trim()}
                      alt={businessName || "Business preview"}
                      className="h-full w-full object-cover"
                    />
                  </div>
                </div>
              )}
            </div>
          </section>
        )}

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-xl bg-[#a8f070] px-6 py-3 text-sm font-bold text-[#12392e] shadow-sm transition-colors hover:bg-[#96de5d] disabled:opacity-60"
          >
            {saving ? (
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            ) : (
              <Save className="h-4 w-4" aria-hidden="true" />
            )}
            {saving ? "Saving changes..." : "Save Profile"}
          </button>
        </div>
      </form>
    </div>
  );
}
