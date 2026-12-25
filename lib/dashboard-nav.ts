export type DashboardRole = "customer" | "manager" | "admin";

export type NavItem = {
  label: string;
  href: string;
  icon:
    | "overview"
    | "packages"
    | "bookings"
    | "events"
    | "payments"
    | "profile"
    | "managers"
    | "customers"
    | "categories"
    | "transactions";
  exact?: boolean;
};

export type NavGroup = {
  label: string;
  items: NavItem[];
};

export const DASHBOARD_NAV: Record<DashboardRole, NavGroup[]> = {
  customer: [
    {
      label: "Overview",
      items: [{ label: "Overview", href: "/dashboard/customer", icon: "overview", exact: true }],
    },
    {
      label: "My Activity",
      items: [
        { label: "Explore Packages", href: "/dashboard/customer/packages", icon: "packages" },
        { label: "My Bookings", href: "/dashboard/customer/bookings", icon: "bookings" },
      ],
    },
    {
      label: "Account",
      items: [{ label: "Profile", href: "/dashboard/customer/profile", icon: "profile" }],
    },
  ],
  manager: [
    {
      label: "Overview",
      items: [{ label: "Overview", href: "/dashboard/manager", icon: "overview", exact: true }],
    },
    {
      label: "Operations",
      items: [
        { label: "My Packages", href: "/dashboard/manager/packages", icon: "packages" },
        { label: "Booking Requests", href: "/dashboard/manager/bookings", icon: "bookings" },
        { label: "Events", href: "/dashboard/manager/events", icon: "events" },
        { label: "Payments", href: "/dashboard/manager/payments", icon: "payments" },
      ],
    },
    {
      label: "Account",
      items: [{ label: "Profile", href: "/dashboard/manager/profile", icon: "profile" }],
    },
  ],
  admin: [
    {
      label: "Overview",
      items: [{ label: "Overview", href: "/dashboard/admin", icon: "overview", exact: true }],
    },
    {
      label: "Management",
      items: [
        { label: "Managers", href: "/dashboard/admin/managers", icon: "managers" },
        { label: "Customers", href: "/dashboard/admin/customers", icon: "customers" },
        { label: "Packages", href: "/dashboard/admin/packages", icon: "packages" },
        { label: "Categories", href: "/dashboard/admin/categories", icon: "categories" },
      ],
    },
    {
      label: "Operations",
      items: [
        { label: "Bookings", href: "/dashboard/admin/bookings", icon: "bookings" },
        { label: "Transactions", href: "/dashboard/admin/transactions", icon: "transactions" },
      ],
    },
    {
      label: "Account",
      items: [{ label: "Profile", href: "/dashboard/admin/profile", icon: "profile" }],
    },
  ],
};

export function getDashboardBase(role: DashboardRole) {
  return `/dashboard/${role}`;
}

export function isActivePath(pathname: string, href: string, exact?: boolean) {
  if (exact) return pathname === href;
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function formatRoleLabel(role: DashboardRole) {
  return role.charAt(0).toUpperCase() + role.slice(1);
}
