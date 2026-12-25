"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  BarChart3,
  CalendarDays,
  CreditCard,
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
  Shapes,
  Shield,
  UserCircle2,
  Users,
  X,
} from "lucide-react";

import { signOut, useSession } from "@/lib/auth-client";
import { cn } from "@/lib/utils";
import {
  DASHBOARD_NAV,
  formatRoleLabel,
  isActivePath,
  type DashboardRole,
  type NavItem,
} from "@/lib/dashboard-nav";

const iconMap = {
  overview: LayoutDashboard,
  packages: Package,
  bookings: CalendarDays,
  events: CalendarDays,
  payments: CreditCard,
  profile: UserCircle2,
  managers: Shield,
  customers: Users,
  categories: Shapes,
  transactions: BarChart3,
} as const;

function BrandMark() {
  return (
    <span
      aria-hidden="true"
      className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-primary text-white shadow-[0_6px_16px_rgba(17,57,46,0.22)]"
    >
      <svg
        viewBox="0 0 24 24"
        className="h-[18px] w-[18px]"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M12 3c-3.5 0-6.5 2.6-7 6h14c-.5-3.4-3.5-6-7-6Z" />
        <path d="M4 12h16" />
        <path d="M7 12v2a5 5 0 0 0 10 0v-2" />
        <path d="M12 6V3" />
      </svg>
    </span>
  );
}

function NavIcon({ name }: { name: NavItem["icon"] }) {
  const Icon = iconMap[name];
  return <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />;
}

function roleBadgeStyles(role: DashboardRole) {
  if (role === "admin") return "bg-[#edf6f1] text-[#12392e] border-[#d7e8df]";
  if (role === "manager") return "bg-[#fff8ea] text-[#8a5a10] border-[#f2dfb8]";
  return "bg-[#f3f6f5] text-[#425650] border-[#e3e9e5]";
}

export function DashboardShell({
  role,
  children,
}: {
  role: DashboardRole;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const { data: session, isPending } = useSession();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  const sessionRole = ((session?.user as { role?: string } | undefined)?.role as
    | DashboardRole
    | undefined) ?? null;
  const activeRole: DashboardRole = sessionRole || role;
  const navGroups = DASHBOARD_NAV[activeRole];

  useEffect(() => {
    if (isPending) return;
    if (!session?.user) {
      router.replace(`/login?callbackUrl=${encodeURIComponent(pathname)}`);
      return;
    }
    // Keep client navigation in sync if the user's role changes server-side.
    if (sessionRole && sessionRole !== activeRole) {
      router.replace(`/dashboard/${sessionRole}`);
    }
  }, [isPending, session?.user, sessionRole, activeRole, router, pathname]);

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  const pageTitle =
    navGroups
      .flatMap((g) => g.items)
      .find((item) => isActivePath(pathname, item.href, item.exact))?.label || "Dashboard";

  if (isPending) {
    return (
      <div className="flex min-h-svh items-center justify-center bg-[#f7f9f8] px-4">
        <div className="rounded-2xl border border-border-subtle bg-white px-6 py-5 text-sm text-text-secondary shadow-sm">
          Loading your dashboard...
        </div>
      </div>
    );
  }

  if (!session?.user) {
    return (
      <div className="flex min-h-svh items-center justify-center bg-[#f7f9f8] px-4">
        <div className="rounded-2xl border border-border-subtle bg-white px-6 py-5 text-sm text-text-secondary shadow-sm">
          Redirecting to sign in...
        </div>
      </div>
    );
  }

  async function handleLogout() {
    setLoggingOut(true);
    try {
      await signOut();
      window.location.href = "/login";
    } finally {
      setLoggingOut(false);
    }
  }

  const sidebarContent = (
    <>
      <div className="flex h-[72px] items-center gap-3 border-b border-border-subtle px-5">
        <Link href="/" className="flex items-center gap-3" aria-label="FeastFlow home">
          <BrandMark />
          <div className="leading-none">
            <span className="block font-serif text-[1.35rem] font-semibold tracking-tight text-[#12392e]">
              FeastFlow
            </span>
            <span className="mt-1 block text-[10px] font-medium tracking-[0.18em] text-[#6c7f77] uppercase">
              Dashboard
            </span>
          </div>
        </Link>
      </div>

      <div className="flex-1 overflow-y-auto px-3 py-4">
        <div className="mb-4 px-2">
          <span
            className={cn(
              "inline-flex items-center rounded-full border px-2.5 py-1 text-[11px] font-semibold tracking-wide uppercase",
              roleBadgeStyles(activeRole),
            )}
          >
            {formatRoleLabel(activeRole)} workspace
          </span>
        </div>

        <nav aria-label="Dashboard navigation" className="space-y-5">
          {navGroups.map((group) => (
            <div key={group.label}>
              <p className="px-3 pb-2 text-[11px] font-semibold tracking-[0.16em] text-[#6f827a] uppercase">
                {group.label}
              </p>
              <ul className="space-y-1">
                {group.items.map((item) => {
                  const active = isActivePath(pathname, item.href, item.exact);
                  return (
                    <li key={item.href}>
                      <Link
                        href={item.href}
                        aria-current={active ? "page" : undefined}
                        className={cn(
                          "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors",
                          active
                            ? "bg-[#edf6f1] text-[#12392e] shadow-[inset_0_0_0_1px_#d7e8df]"
                            : "text-[#526660] hover:bg-[#f6f8f6] hover:text-[#12392e]",
                        )}
                      >
                        <span className={cn(active ? "text-[#12392e]" : "text-[#6f827a]")}>
                          <NavIcon name={item.icon} />
                        </span>
                        <span>{item.label}</span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </nav>
      </div>

      <div className="border-t border-border-subtle p-4">
        <div className="flex items-center gap-3 rounded-2xl bg-surface-muted px-3 py-3">
          <div className="flex h-9 w-9 items-center justify-center overflow-hidden rounded-full bg-brand-accent text-sm font-semibold text-brand-primary">
            {session?.user?.image ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={session.user.image}
                alt={session.user.name || "User"}
                className="h-full w-full object-cover"
              />
            ) : (
              (session?.user?.name || "U").charAt(0).toUpperCase()
            )}
          </div>
          <div className="min-w-0 flex-1 lg:h-full lg:overflow-y-auto">
            <p className="truncate text-sm font-semibold text-text-primary">
              {isPending ? "Loading..." : session?.user?.name || "Guest"}
            </p>
            <p className="truncate text-xs capitalize text-text-secondary">
              {sessionRole || "Not signed in"}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={handleLogout}
          disabled={loggingOut || !session?.user}
          className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-xl border border-border-subtle px-3 py-2.5 text-sm font-medium text-[#5a6762] transition-colors hover:bg-[#fdf5f4] hover:text-[#b83d30] disabled:cursor-not-allowed disabled:opacity-60"
        >
          <LogOut className="h-4 w-4" aria-hidden="true" />
          {loggingOut ? "Logging out..." : "Log out"}
        </button>
      </div>
    </>
  );

  return (
    <div className="min-h-svh overflow-x-clip bg-[#f7f9f8] lg:h-svh lg:overflow-hidden">
      <div className="mx-auto flex w-full max-w-[1600px] lg:h-full">
        {/* Desktop sidebar */}
        <aside className="hidden w-[280px] shrink-0 border-r border-border-subtle bg-white lg:flex lg:h-full lg:flex-col">
          {sidebarContent}
        </aside>

        {/* Mobile sidebar */}
        {mobileOpen && (
          <div className="fixed inset-0 z-[60] lg:hidden" role="dialog" aria-modal="true" aria-label="Dashboard navigation">
            <button
              type="button"
              className="absolute inset-0 bg-[#14261f]/30"
              aria-label="Close navigation"
              onClick={() => setMobileOpen(false)}
            />
            <aside className="absolute top-0 left-0 flex h-full w-[300px] max-w-[88vw] flex-col border-r border-border-subtle bg-white shadow-2xl">
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                className="absolute top-4 right-4 inline-flex h-9 w-9 items-center justify-center rounded-lg border border-border-subtle text-text-secondary hover:bg-surface-muted"
                aria-label="Close menu"
              >
                <X className="h-4 w-4" />
              </button>
              {sidebarContent}
            </aside>
          </div>
        )}

        <div className="min-w-0 flex-1 lg:h-full lg:overflow-y-auto">
          <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-border-subtle/80 bg-white/90 px-4 backdrop-blur-md sm:px-6">
            <div className="flex items-center gap-3">
              <button
                type="button"
                className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-border-subtle text-text-primary hover:bg-surface-muted lg:hidden"
                aria-label="Open navigation menu"
                onClick={() => setMobileOpen(true)}
              >
                <Menu className="h-5 w-5" aria-hidden="true" />
              </button>
              <div>
                <p className="text-xs font-medium tracking-[0.14em] text-[#6f827a] uppercase">
                  {formatRoleLabel(activeRole)} dashboard
                </p>
                <h1 className="font-serif text-xl font-semibold tracking-tight text-text-primary sm:text-2xl">
                  {pageTitle}
                </h1>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <Link
                href="/"
                className="inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-[#526660] transition-colors hover:bg-surface-muted hover:text-[#12392e]"
              >
                <span aria-hidden="true">←</span>
                <span className="hidden sm:inline">Back to homepage</span>
                <span className="sm:hidden">Home</span>
              </Link>
              <div className="hidden h-9 w-9 items-center justify-center overflow-hidden rounded-full bg-brand-accent text-sm font-semibold text-brand-primary sm:flex">
                {session?.user?.image ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={session.user.image} alt={session.user.name || "User"} className="h-full w-full object-cover" />
                ) : (
                  (session?.user?.name || "U").charAt(0).toUpperCase()
                )}
              </div>
            </div>
          </header>

          <main className="p-4 sm:p-6 lg:p-8">{children}</main>
        </div>
      </div>
    </div>
  );
}
