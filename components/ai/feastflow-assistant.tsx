"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import {
  ArrowUpRight,
  Loader2,
  MessageSquareText,
  RotateCcw,
  Send,
  Sparkles,
  Users,
  X,
} from "lucide-react";

import { publicApiFetch } from "@/lib/api-client";
import { formatMoney } from "@/lib/booking-types";
import { cn } from "@/lib/utils";

type SuggestedPackage = {
  id: string;
  name: string;
  categoryName: string;
  pricePerPerson: number;
  minimumGuestCount: number;
  image: string;
};

type ChatMessage = {
  id: string;
  role: "user" | "assistant";
  content: string;
  suggestedPackages?: SuggestedPackage[];
  isError?: boolean;
};

const STARTER_PROMPTS = [
  "Birthday party for 30 guests, what packages fit?",
  "What is included in your wedding packages?",
  "How do bookings and Stripe payments work?",
];

export function FeastFlowAssistant() {
  const pathname = usePathname();
  const isDashboard = pathname?.startsWith("/dashboard") ?? false;
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [lastPrompt, setLastPrompt] = useState<string | null>(null);
  const scrollRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (open && scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, loading, open]);

  async function sendMessage(rawText: string) {
    const text = rawText.trim();
    if (!text || loading) return;

    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      role: "user",
      content: text,
    };

    const historyPayload = messages
      .filter((m) => !m.isError)
      .slice(-8)
      .map((m) => ({ role: m.role, content: m.content }));

    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setLastPrompt(text);
    setLoading(true);

    try {
      const res = await publicApiFetch<{
        reply: string;
        suggestedPackages?: SuggestedPackage[];
      }>("/ai/chat", {
        method: "POST",
        body: JSON.stringify({
          message: text,
          history: historyPayload,
        }),
      });

      const assistantMsg: ChatMessage = {
        id: `assistant-${Date.now()}`,
        role: "assistant",
        content: res.data?.reply || "Here is what I found for your event.",
        suggestedPackages: res.data?.suggestedPackages || [],
      };
      setMessages((prev) => [...prev, assistantMsg]);
      setLastPrompt(null);
    } catch (err) {
      const errorText =
        err instanceof Error
          ? err.message
          : "FeastFlow Assistant could not respond right now. Please try again.";
      setMessages((prev) => [
        ...prev,
        {
          id: `error-${Date.now()}`,
          role: "assistant",
          content: errorText,
          isError: true,
        },
      ]);
    } finally {
      setLoading(false);
    }
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    void sendMessage(input);
  }

  function handleClear() {
    setMessages([]);
    setLastPrompt(null);
    setInput("");
  }

  return (
    <div
      className={cn(
        "fixed bottom-4 z-40 flex flex-col",
        isDashboard
          ? "left-4 items-start lg:left-[300px]"
          : "right-4 items-end sm:bottom-5 sm:right-5",
      )}
    >
      {open && (
        <section
          aria-label="FeastFlow Assistant chat"
          className="mb-3 flex h-[min(580px,calc(100vh-6.5rem))] w-[calc(100vw-2rem)] flex-col overflow-hidden rounded-3xl border border-[#cfe0d7] bg-white shadow-[0_24px_60px_rgba(17,57,46,0.22)] sm:w-[400px]"
        >
          <header className="flex items-center justify-between gap-3 bg-[#12392e] px-5 py-4 text-white">
            <div className="flex items-center gap-3">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#a8f070] text-[#12392e]">
                <Sparkles className="h-4 w-4" aria-hidden="true" />
              </span>
              <div>
                <h2 className="font-serif text-base font-semibold leading-tight">
                  FeastFlow Assistant
                </h2>
                <p className="text-[11px] text-white/75">
                  AI catering &amp; package guide
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1">
              {messages.length > 0 && (
                <button
                  type="button"
                  onClick={handleClear}
                  className="rounded-lg p-1.5 text-white/80 transition-colors hover:bg-white/10 hover:text-white"
                  aria-label="Clear conversation"
                  title="New conversation"
                >
                  <RotateCcw className="h-4 w-4" aria-hidden="true" />
                </button>
              )}
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="rounded-lg p-1.5 text-white/80 transition-colors hover:bg-white/10 hover:text-white"
                aria-label="Close FeastFlow Assistant"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </header>

          <div ref={scrollRef} className="flex-1 space-y-4 overflow-y-auto bg-[#f7f9f7] p-4">
            {messages.length === 0 ? (
              <div className="space-y-4">
                <div className="rounded-2xl border border-border-subtle bg-white p-4 text-sm leading-6 text-text-secondary shadow-xs">
                  <p className="font-semibold text-text-primary">
                    Welcome to FeastFlow Assistant!
                  </p>
                  <p className="mt-1">
                    Tell me your event type, guest count, budget, or food preferences and I&apos;ll
                    recommend real catering packages from our platform.
                  </p>
                </div>

                <div>
                  <p className="mb-2 text-[11px] font-semibold tracking-wider text-[#5f7a6f] uppercase">
                    Try asking
                  </p>
                  <div className="flex flex-col gap-2">
                    {STARTER_PROMPTS.map((prompt) => (
                      <button
                        key={prompt}
                        type="button"
                        onClick={() => void sendMessage(prompt)}
                        className="rounded-xl border border-[#d7e7df] bg-white px-3.5 py-2.5 text-left text-xs font-medium text-[#12392e] transition-colors hover:border-[#12392e] hover:bg-[#edf6f1]"
                      >
                        {prompt}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              messages.map((msg) => (
                <div
                  key={msg.id}
                  className={cn(
                    "flex flex-col gap-2",
                    msg.role === "user" ? "items-end" : "items-start",
                  )}
                >
                  <div
                    className={cn(
                      "max-w-[88%] rounded-2xl px-4 py-2.5 text-sm leading-6 whitespace-pre-line",
                      msg.role === "user"
                        ? "rounded-br-sm bg-[#12392e] text-white"
                        : msg.isError
                          ? "rounded-bl-sm border border-[#f2cfca] bg-[#fdf2f0] text-[#9b2c23]"
                          : "rounded-bl-sm border border-border-subtle bg-white text-text-primary shadow-xs",
                    )}
                  >
                    {msg.content}
                    {msg.isError && lastPrompt && (
                      <button
                        type="button"
                        onClick={() => void sendMessage(lastPrompt)}
                        className="mt-2 block text-xs font-semibold underline"
                      >
                        Retry last message
                      </button>
                    )}
                  </div>

                  {msg.suggestedPackages && msg.suggestedPackages.length > 0 && (
                    <div className="w-full max-w-[92%] space-y-2">
                      {msg.suggestedPackages.map((pkg) => (
                        <Link
                          key={pkg.id}
                          href={`/packages/${pkg.id}`}
                          className="group flex items-center justify-between gap-3 rounded-2xl border border-[#d7e7df] bg-white p-3 shadow-xs transition-all hover:border-[#12392e] hover:shadow-sm"
                        >
                          <div className="min-w-0 flex-1">
                            <p className="text-[11px] font-semibold tracking-wide text-[#5f7a6f] uppercase">
                              {pkg.categoryName}
                            </p>
                            <p className="truncate text-sm font-semibold text-text-primary group-hover:text-[#12392e]">
                              {pkg.name}
                            </p>
                            <div className="mt-1 flex flex-wrap items-center gap-3 text-xs text-text-secondary">
                              <span className="font-semibold text-[#12392e]">
                                {formatMoney(pkg.pricePerPerson)} / guest
                              </span>
                              <span className="inline-flex items-center gap-1">
                                <Users className="h-3 w-3" aria-hidden="true" />
                                Min {pkg.minimumGuestCount}
                              </span>
                            </div>
                          </div>
                          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#edf6f1] text-[#12392e] transition-colors group-hover:bg-[#a8f070]">
                            <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                          </span>
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              ))
            )}

            {loading && (
              <div className="flex items-start">
                <div className="inline-flex items-center gap-2 rounded-2xl rounded-bl-sm border border-border-subtle bg-white px-4 py-2.5 text-xs font-medium text-text-secondary shadow-xs">
                  <Loader2 className="h-3.5 w-3.5 animate-spin text-[#12392e]" aria-hidden="true" />
                  FeastFlow Assistant is thinking...
                </div>
              </div>
            )}
          </div>

          <form
            onSubmit={handleSubmit}
            className="flex items-center gap-2 border-t border-border-subtle bg-white p-3"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about packages, menus, or booking..."
              maxLength={1500}
              disabled={loading}
              aria-label="Message FeastFlow Assistant"
              className="min-w-0 flex-1 rounded-xl border border-border-subtle bg-[#fbfdfb] px-3.5 py-2.5 text-sm text-text-primary placeholder:text-[#7a8882] focus:border-[#12392e] focus:bg-white focus:outline-none disabled:opacity-60"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              aria-label="Send message"
              className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#a8f070] text-[#12392e] shadow-xs transition-colors hover:bg-[#96de5d] disabled:opacity-50"
            >
              <Send className="h-4 w-4" aria-hidden="true" />
            </button>
          </form>
        </section>
      )}

      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-label={open ? "Close FeastFlow Assistant" : "Open FeastFlow Assistant"}
        className={cn(
          "inline-flex items-center gap-2 rounded-full bg-[#12392e] text-xs font-semibold text-white shadow-[0_14px_32px_rgba(17,57,46,0.28)] transition-all hover:-translate-y-0.5 hover:bg-[#0d2c23] sm:text-sm",
          isDashboard
            ? "h-11 w-11 justify-center sm:h-auto sm:w-auto sm:px-3.5 sm:py-2"
            : "px-3.5 py-2.5 sm:px-4 sm:py-3",
        )}
      >
        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#a8f070] text-[#12392e]">
          {open ? (
            <X className="h-4 w-4" aria-hidden="true" />
          ) : (
            <MessageSquareText className="h-4 w-4" aria-hidden="true" />
          )}
        </span>
        <span className="hidden sm:inline">FeastFlow Assistant</span>
      </button>
    </div>
  );
}
