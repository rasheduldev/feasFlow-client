"use client";

import { useState } from "react";
import { Clock, Mail, MapPin, Phone, Send } from "lucide-react";

import { Container } from "@/components/ui/container";
import { toast } from "@/components/ui/toaster";

export default function ContactPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [submitted, setSubmitted] = useState(false);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (name.trim().length < 2 || !email.trim() || message.trim().length < 10) {
      toast.error("Please fill in your name, email, and a message of at least 10 characters.");
      return;
    }
    setSubmitted(true);
    toast.success("Thank you! Your message has been received by the FeastFlow team.");
    setName("");
    setEmail("");
    setSubject("");
    setMessage("");
  }

  return (
    <main className="bg-[#f7f9f7]">
      <section className="border-b border-[#dce8e2] bg-[#11392e] text-white">
        <Container className="py-12 sm:py-16 lg:py-20">
          <p className="inline-flex items-center gap-2 rounded-full border border-[#a8f070]/30 bg-[#a8f070]/10 px-4 py-2 text-[11px] font-semibold tracking-[0.22em] text-[#c7f7a3] uppercase">
            <span className="h-1.5 w-1.5 rounded-full bg-[#a8f070]" aria-hidden="true" />
            Contact Us
          </p>
          <h1 className="mt-4 max-w-2xl font-serif text-3xl font-semibold leading-[1.15] tracking-tight sm:text-5xl">
            We&apos;re here to help with{" "}
            <span className="text-[#a8f070]">your event.</span>
          </h1>
          <p className="mt-4 max-w-xl text-sm leading-7 text-[#d4e4dc] sm:text-base">
            Have questions about catering packages, manager onboarding, or booking payments? Reach
            out to our support team anytime.
          </p>
        </Container>
      </section>

      <Container className="py-12 sm:py-16">
        <div className="grid gap-8 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
          <div className="space-y-4">
            {[
              {
                title: "Office Address",
                value: "House 24, Road 11, Banani, Dhaka 1213, Bangladesh",
                icon: MapPin,
              },
              {
                title: "Phone Support",
                value: "+880 1700-123456",
                icon: Phone,
              },
              {
                title: "Email",
                value: "hello@feastflow.com",
                icon: Mail,
              },
              {
                title: "Support Hours",
                value: "Saturday – Thursday, 9:00 AM – 8:00 PM (BST)",
                icon: Clock,
              },
            ].map((info) => {
              const Icon = info.icon;
              return (
                <div
                  key={info.title}
                  className="flex items-start gap-4 rounded-2xl border border-border-subtle bg-white p-5 shadow-sm"
                >
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#edf6f1] text-[#12392e]">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <div>
                    <p className="text-xs font-semibold tracking-wider text-[#5f7a6f] uppercase">
                      {info.title}
                    </p>
                    <p className="mt-1 text-sm font-medium text-text-primary">{info.value}</p>
                  </div>
                </div>
              );
            })}
          </div>

          <form
            onSubmit={handleSubmit}
            className="rounded-3xl border border-border-subtle bg-white p-6 shadow-sm sm:p-8"
          >
            <h2 className="font-serif text-2xl font-semibold text-text-primary">
              Send us a message
            </h2>
            <p className="mt-1 text-sm text-text-secondary">
              Fill out the form below and our team will respond promptly.
            </p>

            {submitted && (
              <div
                role="status"
                className="mt-4 rounded-2xl border border-[#c7e4d3] bg-[#edf6f1] px-4 py-3 text-sm font-medium text-[#12392e]"
              >
                Your message has been sent! Our support team will get back to you soon.
              </div>
            )}

            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="contact-name" className="block text-sm font-medium text-text-primary">
                  Your Name
                </label>
                <input
                  id="contact-name"
                  type="text"
                  required
                  minLength={2}
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    if (submitted) setSubmitted(false);
                  }}
                  placeholder="Full name"
                  className="mt-1.5 w-full rounded-xl border border-border-subtle px-3.5 py-2.5 text-sm text-text-primary focus:border-[#12392e] focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="contact-email" className="block text-sm font-medium text-text-primary">
                  Email Address
                </label>
                <input
                  id="contact-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (submitted) setSubmitted(false);
                  }}
                  placeholder="you@example.com"
                  className="mt-1.5 w-full rounded-xl border border-border-subtle px-3.5 py-2.5 text-sm text-text-primary focus:border-[#12392e] focus:outline-none"
                />
              </div>
            </div>

            <div className="mt-4">
              <label htmlFor="contact-subject" className="block text-sm font-medium text-text-primary">
                Subject
              </label>
              <input
                id="contact-subject"
                type="text"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="Booking inquiry, partner onboarding, or feedback"
                className="mt-1.5 w-full rounded-xl border border-border-subtle px-3.5 py-2.5 text-sm text-text-primary focus:border-[#12392e] focus:outline-none"
              />
            </div>

            <div className="mt-4">
              <label htmlFor="contact-message" className="block text-sm font-medium text-text-primary">
                Message
              </label>
              <textarea
                id="contact-message"
                rows={4}
                required
                minLength={10}
                value={message}
                onChange={(e) => {
                  setMessage(e.target.value);
                  if (submitted) setSubmitted(false);
                }}
                placeholder="Tell us how we can help..."
                className="mt-1.5 w-full rounded-xl border border-border-subtle px-3.5 py-2.5 text-sm text-text-primary focus:border-[#12392e] focus:outline-none"
              />
            </div>

            <button
              type="submit"
              className="mt-6 inline-flex min-h-[46px] items-center gap-2 rounded-xl bg-[#a8f070] px-6 py-3 text-sm font-bold text-[#12392e] shadow-sm transition-colors hover:bg-[#96de5d]"
            >
              <Send className="h-4 w-4" aria-hidden="true" />
              Send Message
            </button>
          </form>
        </div>
      </Container>
    </main>
  );
}
