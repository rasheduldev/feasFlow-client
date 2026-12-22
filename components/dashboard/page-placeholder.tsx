import type { LucideIcon } from "lucide-react";

type PagePlaceholderProps = {
  title: string;
  description: string;
  icon: LucideIcon;
};

export function PagePlaceholder({ title, description, icon: Icon }: PagePlaceholderProps) {
  return (
    <div className="rounded-3xl border border-border-subtle bg-white p-6 shadow-sm sm:p-8">
      <div className="flex items-start gap-4">
        <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#edf6f1] text-[#12392e]">
          <Icon className="h-6 w-6" aria-hidden="true" />
        </span>
        <div>
          <p className="text-xs font-semibold tracking-[0.18em] text-brand-primary/70 uppercase">
            Placeholder
          </p>
          <h2 className="mt-2 font-serif text-2xl font-semibold tracking-tight text-text-primary">
            {title}
          </h2>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-text-secondary">{description}</p>
        </div>
      </div>

      <div className="mt-8 rounded-2xl border border-dashed border-[#d7e5de] bg-[#fbfdfb] px-5 py-10 text-center">
        <p className="text-sm font-medium text-text-primary">This section is planned for a next step.</p>
        <p className="mt-2 text-sm text-text-secondary">
          The dashboard layout and navigation are in place so this page can be implemented independently.
        </p>
      </div>
    </div>
  );
}
