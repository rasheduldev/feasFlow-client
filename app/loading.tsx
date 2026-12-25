import { Loader2 } from "lucide-react";

export default function GlobalLoading() {
  return (
    <div
      role="status"
      aria-live="polite"
      className="flex min-h-[60vh] flex-col items-center justify-center bg-[#f7f9f7] px-4 py-16 text-center"
    >
      <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#12392e] text-[#a8f070] shadow-md">
        <Loader2 className="h-7 w-7 animate-spin" aria-hidden="true" />
      </div>
      <p className="mt-4 font-serif text-lg font-semibold text-text-primary">
        Loading FeastFlow...
      </p>
      <p className="mt-1 text-sm text-text-secondary">
        Preparing your catering experience.
      </p>
    </div>
  );
}
