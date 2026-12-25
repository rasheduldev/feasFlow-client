"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";

import { Container } from "@/components/ui/container";
import { NAV_LINKS, SITE_NAME } from "@/lib/constants";
import { signOut, useSession } from "@/lib/auth-client";
import { cn } from "@/lib/utils";

export type NavUser = {
  name: string;
  image?: string | null;
  role: "customer" | "manager" | "admin";
};

type NavbarProps = {
  initialUser?: NavUser | null;
};

function BrandMark() {
  return (
    <span
      aria-hidden="true"
      className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-primary text-white shadow-[0_6px_16px_rgba(11,79,60,0.22)]"
    >
      <svg
        viewBox="0 0 24 24"
        className="h-5 w-5"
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

function MenuIcon({ open }: { open: boolean }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className="h-5 w-5"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      aria-hidden="true"
    >
      {open ? (
        <>
          <path d="M6 6l12 12" />
          <path d="M18 6 6 18" />
        </>
      ) : (
        <>
          <path d="M4 7h16" />
          <path d="M4 12h16" />
          <path d="M4 17h16" />
        </>
      )}
    </svg>
  );
}

function getDashboardHref(role: NavUser["role"]) {
  return `/dashboard/${role}`;
}

export function Navbar({ initialUser }: NavbarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { data: session, isPending } = useSession();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const profileRef = useRef<HTMLDivElement>(null);

  const sessionUser: NavUser | null = session?.user
    ? {
        name: session.user.name || "User",
        image: session.user.image,
        role: ((session.user as { role?: string }).role as NavUser["role"]) || "customer",
      }
    : null;

  const hasInitialUser = initialUser !== undefined;
  const showLoading = isPending && !hasInitialUser;
  const currentUser = isPending && hasInitialUser ? initialUser : sessionUser;

  useEffect(() => {
    setMobileOpen(false);
    setProfileOpen(false);
  }, [pathname]);

  useEffect(() => {
    function handleOutsideClick(event: MouseEvent) {
      if (profileRef.current && !profileRef.current.contains(event.target as Node)) {
        setProfileOpen(false);
      }
    }

    function handleEscape(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setProfileOpen(false);
        setMobileOpen(false);
      }
    }

    document.addEventListener("mousedown", handleOutsideClick);
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);

  const isActive = (href: string) => {
    if (href === "/") return pathname === "/";
    return pathname.startsWith(href);
  };

  async function handleLogout() {
    setIsLoggingOut(true);
    try {
      await signOut();
      setProfileOpen(false);
      setMobileOpen(false);
      router.push("/");
      router.refresh();
    } finally {
      setIsLoggingOut(false);
    }
  }

  return (
    <header className="sticky top-0 z-50 border-b border-border-subtle/70 bg-white/92 backdrop-blur-md">
      <Container>
        <div className="flex h-[72px] items-center justify-between gap-4">
          <Link href="/" className="flex items-center gap-3" aria-label={`${SITE_NAME} home`}>
            <BrandMark />
            <div className="leading-none">
              <span className="block font-serif text-[1.5rem] leading-none font-semibold tracking-tight text-[#12392e]">
                {SITE_NAME}
              </span>
              <span className="mt-1 hidden text-[10px] font-medium tracking-[0.2em] text-[#6c7f77] uppercase sm:block">
                Catering & Events
              </span>
            </div>
          </Link>

          <nav aria-label="Primary navigation" className="hidden items-center gap-1 lg:flex">
            {NAV_LINKS.map((link) => {
              const active = isActive(link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={cn(
                    "rounded-lg px-4 py-2 text-[14px] font-semibold transition-colors duration-200",
                    active
                      ? "bg-[#edf6f1] text-[#12392e]"
                      : "text-[#41564e] hover:bg-[#f5f7f5] hover:text-[#12392e]",
                  )}
                  aria-current={active ? "page" : undefined}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>

          <div className="hidden items-center gap-3 lg:flex">
            {showLoading ? (
              <div className="h-10 w-28 animate-pulse rounded-[10px] bg-surface-muted" aria-hidden="true" />
            ) : currentUser ? (
              <div className="relative" ref={profileRef}>
                <button
                  type="button"
                  onClick={() => setProfileOpen((prev) => !prev)}
                  className="flex items-center gap-3 rounded-full border border-border-subtle bg-white py-1.5 pr-3 pl-1.5 transition-colors hover:border-[#bfd4c9] hover:bg-surface-muted"
                  aria-haspopup="menu"
                  aria-expanded={profileOpen}
                  aria-label="Open profile menu"
                >
                  <span className="flex h-9 w-9 items-center justify-center overflow-hidden rounded-full bg-brand-accent text-sm font-semibold text-brand-primary">
                    {currentUser.image ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={currentUser.image}
                        alt={currentUser.name}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      currentUser.name.charAt(0).toUpperCase()
                    )}
                  </span>
                  <span className="max-w-[120px] truncate text-sm font-medium text-text-primary">
                    {currentUser.name}
                  </span>
                  <svg
                    viewBox="0 0 20 20"
                    className={cn(
                      "h-4 w-4 text-text-secondary transition-transform",
                      profileOpen && "rotate-180",
                    )}
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    aria-hidden="true"
                  >
                    <path d="m5 7.5 5 5 5-5" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </button>

                {profileOpen && (
                  <div
                    role="menu"
                    aria-label="Profile menu"
                    className="absolute right-0 mt-3 w-56 rounded-2xl border border-border-subtle bg-white p-2 shadow-[0_16px_40px_rgba(20,38,31,0.10)]"
                  >
                    <div className="border-b border-border-subtle px-3 py-3">
                      <p className="text-sm font-semibold text-text-primary">{currentUser.name}</p>
                      <p className="mt-0.5 text-xs capitalize text-text-secondary">
                        {currentUser.role}
                      </p>
                    </div>
                    <div className="py-2">
                      <Link
                        href={getDashboardHref(currentUser.role)}
                        role="menuitem"
                        className="flex items-center rounded-lg px-3 py-2.5 text-sm text-text-primary transition-colors hover:bg-surface-muted"
                      >
                        Dashboard
                      </Link>
                      <Link
                        href={`${getDashboardHref(currentUser.role)}/profile`}
                        role="menuitem"
                        className="flex items-center rounded-lg px-3 py-2.5 text-sm text-text-primary transition-colors hover:bg-surface-muted"
                      >
                        Profile
                      </Link>
                    </div>
                    <div className="border-t border-border-subtle pt-2">
                      <button
                        type="button"
                        role="menuitem"
                        disabled={isLoggingOut}
                        className="flex w-full items-center rounded-lg px-3 py-2.5 text-left text-sm font-medium text-[#b83d30] transition-colors hover:bg-[#fdf3f2] disabled:opacity-60"
                        onClick={handleLogout}
                      >
                        {isLoggingOut ? "Logging out..." : "Logout"}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <>
                <Link
                  href="/login"
                  className="px-4 py-2 text-[14px] font-semibold text-[#12392e] transition-colors hover:text-[#0c2d24]"
                >
                  Login
                </Link>
                <Link
                  href="/register"
                  className="inline-flex min-h-[44px] items-center justify-center rounded-[10px] bg-[#a8f070] px-5 py-2.5 text-[14px] font-bold text-[#12392e] shadow-[0_8px_20px_rgba(17,57,46,0.18)] transition-all duration-200 hover:bg-[#96de5d]"
                >
                  Register
                </Link>
              </>
            )}
          </div>

          <button
            type="button"
            className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-border-subtle text-text-primary transition-colors hover:bg-surface-muted lg:hidden"
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            aria-controls="mobile-nav"
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((prev) => !prev)}
          >
            <MenuIcon open={mobileOpen} />
          </button>
        </div>

        {mobileOpen && (
          <div id="mobile-nav" className="border-t border-border-subtle py-4 lg:hidden">
            <nav aria-label="Mobile navigation" className="flex flex-col gap-1">
              {NAV_LINKS.map((link) => {
                const active = isActive(link.href);
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    className={cn(
                      "rounded-xl px-4 py-3 text-sm font-medium transition-colors",
                      active
                        ? "bg-brand-accent text-brand-primary"
                        : "text-text-secondary hover:bg-surface-muted hover:text-text-primary",
                    )}
                    aria-current={active ? "page" : undefined}
                  >
                    {link.label}
                  </Link>
                );
              })}
            </nav>

            <div className="mt-4 border-t border-border-subtle pt-4">
              {showLoading ? (
                <div className="px-2 py-3 text-sm text-text-secondary">Loading account...</div>
              ) : currentUser ? (
                <div className="space-y-2">
                  <div className="flex items-center gap-3 px-2 py-2">
                    <span className="flex h-10 w-10 items-center justify-center overflow-hidden rounded-full bg-brand-accent text-sm font-semibold text-brand-primary">
                      {currentUser.image ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={currentUser.image}
                          alt={currentUser.name}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        currentUser.name.charAt(0).toUpperCase()
                      )}
                    </span>
                    <div>
                      <p className="text-sm font-semibold text-text-primary">{currentUser.name}</p>
                      <p className="text-xs capitalize text-text-secondary">{currentUser.role}</p>
                    </div>
                  </div>
                  <Link
                    href={getDashboardHref(currentUser.role)}
                    className="block rounded-xl px-4 py-3 text-sm font-medium text-text-primary hover:bg-surface-muted"
                  >
                    Dashboard
                  </Link>
                  <button
                    type="button"
                    disabled={isLoggingOut}
                    onClick={handleLogout}
                    className="block w-full rounded-xl px-4 py-3 text-left text-sm font-medium text-[#b83d30] hover:bg-[#fdf3f2] disabled:opacity-60"
                  >
                    {isLoggingOut ? "Logging out..." : "Logout"}
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-3">
                  <Link
                    href="/login"
                    className="inline-flex min-h-[44px] items-center justify-center rounded-[10px] border border-[#dfe8e3] px-4 py-2.5 text-[14px] font-semibold text-[#12392e] transition-colors hover:bg-[#f5f7f5]"
                  >
                    Login
                  </Link>
                  <Link
                    href="/register"
                    className="inline-flex min-h-[44px] items-center justify-center rounded-[10px] bg-[#a8f070] px-4 py-2.5 text-[14px] font-bold text-[#12392e] transition-colors hover:bg-[#96de5d]"
                  >
                    Register
                  </Link>
                </div>
              )}
            </div>
          </div>
        )}
      </Container>
    </header>
  );
}
