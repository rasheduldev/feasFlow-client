"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useMemo, useState } from "react";

import { signIn, signUp, useSession } from "@/lib/auth-client";

type FieldErrors = {
  name?: string;
  email?: string;
  phone?: string;
  password?: string;
  confirmPassword?: string;
};

function validate(values: {
  name: string;
  email: string;
  phone: string;
  password: string;
  confirmPassword: string;
}) {
  const errors: FieldErrors = {};
  const name = values.name.trim();
  const email = values.email.trim().toLowerCase();
  const phone = values.phone.trim();

  if (!name) errors.name = "Name is required.";
  else if (name.length < 2) errors.name = "Name must be at least 2 characters.";
  else if (name.length > 100) errors.name = "Name must be 100 characters or less.";

  if (!email) errors.email = "Email is required.";
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
    errors.email = "Enter a valid email address.";

  if (phone && !/^[0-9+()\-\s]{7,20}$/.test(phone)) {
    errors.phone = "Enter a valid phone number.";
  }

  if (!values.password) errors.password = "Password is required.";
  else if (values.password.length < 8)
    errors.password = "Password must be at least 8 characters.";
  else if (!/(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/.test(values.password)) {
    errors.password = "Use upper and lower case letters and a number.";
  }

  if (!values.confirmPassword) {
    errors.confirmPassword = "Please confirm your password.";
  } else if (values.password !== values.confirmPassword) {
    errors.confirmPassword = "Passwords do not match.";
  }

  return errors;
}

function GoogleIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden="true">
      <path fill="#4285F4" d="M21.805 10.023h-9.18v3.955h5.273c-.227 1.2-.91 2.216-1.936 2.898l3.127 2.426c1.827-1.682 2.88-4.16 2.88-7.102 0-.686-.061-1.345-.164-1.977Z" />
      <path fill="#34A853" d="M12.625 22c2.618 0 4.814-.868 6.418-2.352l-3.127-2.426c-.868.582-1.977.927-3.291.927-2.534 0-4.68-1.71-5.448-4.01H4.043v2.505A9.373 9.373 0 0 0 12.625 22Z" />
      <path fill="#FBBC05" d="M7.177 14.139A5.633 5.633 0 0 1 6.882 12.4c0-.604.105-1.186.295-1.739V8.156H4.043A9.373 9.373 0 0 0 3.05 12.4c0 1.514.364 2.945 1.007 4.244l3.12-2.505Z" />
      <path fill="#EA4335" d="M12.625 6.651c1.427 0 2.705.491 3.714 1.455l2.784-2.784C17.434 3.67 15.239 2.8 12.625 2.8A9.373 9.373 0 0 0 4.043 8.156l3.134 2.505c.768-2.3 2.914-4.01 5.448-4.01Z" />
    </svg>
  );
}

function RegisterForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { data: session, isPending } = useSession();
  const callbackUrl = searchParams.get("callbackUrl") || "/";
  const oauthError = searchParams.get("error");

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState<string | null>(
    oauthError ? "Google sign-up failed. Please try again or use email and password." : null,
  );
  const [formSuccess, setFormSuccess] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);

  const isBusy = isSubmitting || isGoogleLoading;

  useEffect(() => {
    if (!isPending && session?.user) {
      router.replace(callbackUrl);
    }
  }, [callbackUrl, isPending, router, session?.user]);

  const passwordHint = useMemo(
    () => "At least 8 characters, including uppercase, lowercase, and a number.",
    [],
  );

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError(null);
    setFormSuccess(null);

    const values = { name, email, phone, password, confirmPassword };
    const errors = validate(values);
    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) return;

    setIsSubmitting(true);
    try {
      const result = await signUp.email({
        name: name.trim(),
        email: email.trim().toLowerCase(),
        password,
        phone: phone.trim() || undefined,
        callbackURL: callbackUrl,
      } as {
        name: string;
        email: string;
        password: string;
        phone?: string;
        callbackURL?: string;
      });

      if (result.error) {
        const message = result.error.message || "Could not create your account. Please try again.";
        if (message.toLowerCase().includes("already") || message.toLowerCase().includes("exist")) {
          setFormError("An account with this email already exists. Please sign in instead.");
        } else {
          setFormError(message);
        }
        return;
      }

      setFormSuccess("Account created successfully. Redirecting...");
      router.push(callbackUrl);
      router.refresh();
    } catch {
      setFormError("Something went wrong while creating your account. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleGoogleSignUp() {
    setFormError(null);
    setFormSuccess(null);
    setIsGoogleLoading(true);
    try {
      const result = await signIn.social({
        provider: "google",
        callbackURL: callbackUrl,
        errorCallbackURL: "/register?error=google_signup_failed",
        newUserCallbackURL: callbackUrl,
      });

      if (result?.error) {
        setFormError(
          "Google sign-up is not available right now. Please check the Google OAuth configuration or use email and password.",
        );
        setIsGoogleLoading(false);
      }
    } catch {
      setFormError(
        "Google sign-up is not available right now. Please check the Google OAuth configuration or use email and password.",
      );
      setIsGoogleLoading(false);
    }
  }

  return (
    <div className="w-full max-w-md rounded-[24px] border border-border-subtle bg-white p-6 shadow-[0_16px_40px_rgba(17,57,46,0.06)] sm:p-8">
      <div className="text-center">
        <p className="text-xs font-semibold tracking-[0.18em] text-brand-primary/70 uppercase">
          FeastFlow
        </p>
        <h1 className="mt-3 font-serif text-3xl font-semibold tracking-tight text-text-primary">
          Create your account
        </h1>
        <p className="mt-3 text-sm leading-6 text-text-secondary">
          Register as a customer to explore catering services and manage your bookings.
        </p>
      </div>

      <button
        type="button"
        onClick={handleGoogleSignUp}
        disabled={isBusy}
        className="mt-7 inline-flex min-h-[48px] w-full items-center justify-center gap-3 rounded-[10px] border border-border-subtle bg-white px-4 py-3 text-sm font-semibold text-text-primary transition-colors hover:bg-surface-muted disabled:cursor-not-allowed disabled:opacity-60"
      >
        <GoogleIcon />
        {isGoogleLoading ? "Connecting to Google..." : "Continue with Google"}
      </button>

      <div className="my-6 flex items-center gap-4">
        <span className="h-px flex-1 bg-border-subtle" aria-hidden="true" />
        <span className="text-xs font-medium tracking-[0.16em] text-text-secondary uppercase">
          Or
        </span>
        <span className="h-px flex-1 bg-border-subtle" aria-hidden="true" />
      </div>

      {formError && (
        <div role="alert" className="mb-5 rounded-xl border border-[#f1d2ce] bg-[#fdf5f4] px-4 py-3 text-sm text-[#a63a2f]">
          {formError}
        </div>
      )}
      {formSuccess && (
        <div role="status" className="mb-5 rounded-xl border border-[#cfe7d8] bg-[#f2faf6] px-4 py-3 text-sm text-[#1f6a4f]">
          {formSuccess}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        <div>
          <label htmlFor="name" className="mb-2 block text-sm font-medium text-text-primary">Full name</label>
          <input id="name" name="name" type="text" autoComplete="name" required value={name} onChange={(e) => setName(e.target.value)}
            className="min-h-[48px] w-full rounded-[10px] border border-border-subtle bg-white px-4 py-3 text-sm text-text-primary placeholder:text-[#97a5a0] transition-colors focus:border-brand-primary focus:outline-none"
            placeholder="Your full name" aria-invalid={!!fieldErrors.name} aria-describedby={fieldErrors.name ? "name-error" : undefined} />
          {fieldErrors.name && <p id="name-error" className="mt-2 text-sm text-[#b83d30]">{fieldErrors.name}</p>}
        </div>

        <div>
          <label htmlFor="email" className="mb-2 block text-sm font-medium text-text-primary">Email address</label>
          <input id="email" name="email" type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)}
            className="min-h-[48px] w-full rounded-[10px] border border-border-subtle bg-white px-4 py-3 text-sm text-text-primary placeholder:text-[#97a5a0] transition-colors focus:border-brand-primary focus:outline-none"
            placeholder="you@example.com" aria-invalid={!!fieldErrors.email} aria-describedby={fieldErrors.email ? "email-error" : undefined} />
          {fieldErrors.email && <p id="email-error" className="mt-2 text-sm text-[#b83d30]">{fieldErrors.email}</p>}
        </div>

        <div>
          <label htmlFor="phone" className="mb-2 block text-sm font-medium text-text-primary">
            Phone number <span className="font-normal text-text-secondary">(optional)</span>
          </label>
          <input id="phone" name="phone" type="tel" autoComplete="tel" value={phone} onChange={(e) => setPhone(e.target.value)}
            className="min-h-[48px] w-full rounded-[10px] border border-border-subtle bg-white px-4 py-3 text-sm text-text-primary placeholder:text-[#97a5a0] transition-colors focus:border-brand-primary focus:outline-none"
            placeholder="+880 1XXX-XXXXXX" aria-invalid={!!fieldErrors.phone} aria-describedby={fieldErrors.phone ? "phone-error" : undefined} />
          {fieldErrors.phone && <p id="phone-error" className="mt-2 text-sm text-[#b83d30]">{fieldErrors.phone}</p>}
        </div>

        <div>
          <div className="mb-2 flex items-center justify-between gap-3">
            <label htmlFor="password" className="block text-sm font-medium text-text-primary">Password</label>
            <button type="button" onClick={() => setShowPassword((v) => !v)} className="text-xs font-semibold text-brand-primary hover:underline" aria-pressed={showPassword}>
              {showPassword ? "Hide" : "Show"}
            </button>
          </div>
          <input id="password" name="password" type={showPassword ? "text" : "password"} autoComplete="new-password" required value={password} onChange={(e) => setPassword(e.target.value)}
            className="min-h-[48px] w-full rounded-[10px] border border-border-subtle bg-white px-4 py-3 text-sm text-text-primary placeholder:text-[#97a5a0] transition-colors focus:border-brand-primary focus:outline-none"
            placeholder="Create a strong password" aria-invalid={!!fieldErrors.password} aria-describedby={fieldErrors.password ? "password-error" : "password-hint"} />
          {fieldErrors.password ? (
            <p id="password-error" className="mt-2 text-sm text-[#b83d30]">{fieldErrors.password}</p>
          ) : (
            <p id="password-hint" className="mt-2 text-xs leading-5 text-text-secondary">{passwordHint}</p>
          )}
        </div>

        <div>
          <label htmlFor="confirmPassword" className="mb-2 block text-sm font-medium text-text-primary">Confirm password</label>
          <input id="confirmPassword" name="confirmPassword" type={showPassword ? "text" : "password"} autoComplete="new-password" required value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)}
            className="min-h-[48px] w-full rounded-[10px] border border-border-subtle bg-white px-4 py-3 text-sm text-text-primary placeholder:text-[#97a5a0] transition-colors focus:border-brand-primary focus:outline-none"
            placeholder="Re-enter your password" aria-invalid={!!fieldErrors.confirmPassword} aria-describedby={fieldErrors.confirmPassword ? "confirm-password-error" : undefined} />
          {fieldErrors.confirmPassword && <p id="confirm-password-error" className="mt-2 text-sm text-[#b83d30]">{fieldErrors.confirmPassword}</p>}
        </div>

        <button type="submit" disabled={isBusy}
          className="inline-flex min-h-[48px] w-full items-center justify-center rounded-[10px] bg-[#a8f070] px-5 py-3 text-sm font-bold text-[#12392e] shadow-[0_8px_20px_rgba(17,57,46,0.14)] transition-all duration-200 hover:bg-[#96de5d] disabled:cursor-not-allowed disabled:opacity-70">
          {isSubmitting ? "Creating account..." : "Create account"}
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-text-secondary">
        Already have an account?{" "}
        <Link href={callbackUrl !== "/" ? `/login?callbackUrl=${encodeURIComponent(callbackUrl)}` : "/login"} className="font-semibold text-brand-primary hover:underline">
          Sign in
        </Link>
      </p>
    </div>
  );
}

export default function RegisterPage() {
  return (
    <Suspense
      fallback={
        <div className="w-full max-w-md rounded-[24px] border border-border-subtle bg-white p-8 text-center text-sm text-text-secondary shadow-sm">
          Loading...
        </div>
      }
    >
      <RegisterForm />
    </Suspense>
  );
}
