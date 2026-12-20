import type { ReactNode } from "react";

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <main className="min-h-[calc(100svh-72px)] bg-surface-muted">
      <div className="mx-auto flex min-h-[calc(100svh-72px)] w-full max-w-7xl items-center justify-center px-4 py-10 sm:px-6 lg:px-8">
        {children}
      </div>
    </main>
  );
}
