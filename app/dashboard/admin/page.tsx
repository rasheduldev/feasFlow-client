import Link from "next/link";
import { ArrowRight, CalendarDays, CreditCard, Package, Users } from "lucide-react";

const stats = [
  { label: "Registered Customers", value: "—", icon: Users, note: "Overview data coming soon" },
  { label: "Total Bookings", value: "—", icon: CalendarDays, note: "Overview data coming soon" },
  { label: "Catering Packages", value: "—", icon: Package, note: "Overview data coming soon" },
  { label: "Revenue Received", value: "—", icon: CreditCard, note: "Overview data coming soon" },
];

const quickLinks = [
  {
    title: "Manage Customers",
    description: "View users and assign roles across the platform.",
    href: "/dashboard/admin/customers",
  },
  {
    title: "Manage Managers",
    description: "Review catering managers and account access.",
    href: "/dashboard/admin/managers",
  },
  {
    title: "Manage Packages",
    description: "Moderate catering packages and visibility.",
    href: "/dashboard/admin/packages",
  },
];

export default function AdminOverviewPage() {
  return (
    <div className="space-y-6">
      <section className="rounded-3xl border border-border-subtle bg-white p-6 shadow-sm sm:p-8">
        <p className="text-xs font-semibold tracking-[0.18em] text-brand-primary/70 uppercase">
          Admin overview
        </p>
        <h2 className="mt-3 font-serif text-2xl font-semibold tracking-tight text-text-primary sm:text-3xl">
          Welcome to the FeastFlow admin dashboard
        </h2>
        <p className="mt-3 max-w-2xl text-sm leading-6 text-text-secondary sm:text-base">
          This workspace is set up for platform management. Use the navigation to manage users and
          review core operations. Detailed analytics and management tools will be connected in the
          next implementation steps.
        </p>
      </section>

      <section aria-label="Platform statistics" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <div
              key={stat.label}
              className="rounded-2xl border border-border-subtle bg-white p-5 shadow-sm"
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-sm font-medium text-text-secondary">{stat.label}</p>
                  <p className="mt-3 font-serif text-3xl font-semibold text-text-primary">
                    {stat.value}
                  </p>
                </div>
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#edf6f1] text-[#12392e]">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </span>
              </div>
              <p className="mt-4 text-xs text-[#7a8882]">{stat.note}</p>
            </div>
          );
        })}
      </section>

      <section aria-label="Quick links" className="grid gap-4 lg:grid-cols-3">
        {quickLinks.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className="group rounded-2xl border border-border-subtle bg-white p-5 shadow-sm transition-all hover:-translate-y-0.5 hover:border-[#cfe0d7] hover:shadow-[0_12px_28px_rgba(17,57,46,0.06)]"
          >
            <h3 className="text-base font-semibold text-text-primary">{item.title}</h3>
            <p className="mt-2 text-sm leading-6 text-text-secondary">{item.description}</p>
            <span className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-brand-primary">
              Open
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
            </span>
          </Link>
        ))}
      </section>
    </div>
  );
}
