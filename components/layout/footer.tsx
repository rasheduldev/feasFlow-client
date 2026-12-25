"use client";

import Link from "next/link";
import { useState } from "react";
import { Mail, MapPin, Phone } from "lucide-react";

import { Container } from "@/components/ui/container";

const QUICK_LINKS = [
  { label: "Home", href: "/" },
  { label: "Catering Services", href: "/packages" },
  { label: "About Us", href: "/about" },
  { label: "Contact", href: "/contact" },
];

export function Footer() {
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);

  function handleSubscribe(e: React.FormEvent) {
    e.preventDefault();
    if (!email.trim()) return;
    setSubscribed(true);
    setEmail("");
  }

  return (
    <footer className="bg-[#12392e] text-white">
      <Container className="py-12 sm:py-16">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <Link href="/" className="inline-flex items-center gap-2.5">
              <span
                aria-hidden="true"
                className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#a8f070] text-[#12392e]"
              >
                <svg
                  viewBox="0 0 24 24"
                  className="h-5 w-5"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.9"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M12 3c-3.5 0-6.5 2.6-7 6h14c-.5-3.4-3.5-6-7-6Z" />
                  <path d="M4 12h16" />
                  <path d="M7 12v2a5 5 0 0 0 10 0v-2" />
                  <path d="M12 6V3" />
                </svg>
              </span>
              <span className="font-serif text-xl font-semibold tracking-tight text-white">
                FeastFlow
              </span>
            </Link>
            <p className="mt-4 text-sm leading-6 text-[#c5dbd2]">
              The centralized catering service management platform connecting event hosts with
              verified culinary partners. Transparent fixed pricing, effortless tracking, and
              pay-after-completion security.
            </p>
            <div className="mt-5 flex items-center gap-3">
              <a
                href="https://x.com"
                target="_blank"
                rel="noreferrer"
                aria-label="Follow FeastFlow on X"
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/15 text-[#d7e6df] transition-colors hover:border-[#a8f070] hover:text-[#a8f070]"
              >
                <svg viewBox="0 0 24 24" className="h-4 w-4 fill-current" aria-hidden="true">
                  <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                </svg>
              </a>
              <a
                href="https://facebook.com"
                target="_blank"
                rel="noreferrer"
                aria-label="Follow FeastFlow on Facebook"
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/15 text-xs font-bold text-[#d7e6df] transition-colors hover:border-[#a8f070] hover:text-[#a8f070]"
              >
                f
              </a>
              <a
                href="https://instagram.com"
                target="_blank"
                rel="noreferrer"
                aria-label="Follow FeastFlow on Instagram"
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/15 text-xs font-bold text-[#d7e6df] transition-colors hover:border-[#a8f070] hover:text-[#a8f070]"
              >
                IG
              </a>
            </div>
          </div>

          <div>
            <h3 className="text-xs font-semibold tracking-[0.18em] text-[#a8f070] uppercase">
              Quick Links
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              {QUICK_LINKS.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-[#d0e2da] transition-colors hover:text-[#a8f070]"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold tracking-[0.18em] text-[#a8f070] uppercase">
              Contact Info
            </h3>
            <ul className="mt-4 space-y-3 text-sm text-[#d0e2da]">
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#a8f070]" aria-hidden="true" />
                <span>House 24, Road 11, Banani, Dhaka 1213, Bangladesh</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 shrink-0 text-[#a8f070]" aria-hidden="true" />
                <span>+880 1700-123456</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 shrink-0 text-[#a8f070]" aria-hidden="true" />
                <span>hello@feastflow.com</span>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold tracking-[0.18em] text-[#a8f070] uppercase">
              Newsletter
            </h3>
            <p className="mt-4 text-sm leading-6 text-[#c5dbd2]">
              Get seasonal catering menus and exclusive partner spotlights.
            </p>
            <form onSubmit={handleSubscribe} className="mt-4 flex gap-2">
              <input
                type="email"
                required
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (subscribed) setSubscribed(false);
                }}
                placeholder="Your email address"
                aria-label="Newsletter email address"
                className="min-w-0 flex-1 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-sm text-white placeholder:text-white/60 focus:border-[#a8f070] focus:outline-none"
              />
              <button
                type="submit"
                className="shrink-0 rounded-full bg-[#a8f070] px-4 py-2 text-sm font-bold text-[#12392e] transition-colors hover:bg-[#96de5d]"
              >
                Join
              </button>
            </form>
            {subscribed && (
              <p className="mt-2 text-xs font-medium text-[#a8f070]">
                Thanks for subscribing to FeastFlow updates!
              </p>
            )}
          </div>
        </div>

        <div className="mt-12 flex flex-wrap items-center justify-between gap-4 border-t border-white/15 pt-6 text-xs text-[#b5cdc3]">
          <p>&copy; {new Date().getFullYear()} FeastFlow Catering Platform. All rights reserved.</p>
          <p>Transparent pricing &middot; Pay after service completion</p>
        </div>
      </Container>
    </footer>
  );
}
