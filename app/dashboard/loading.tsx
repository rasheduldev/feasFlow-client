export default function DashboardLoading() {
  return (
    <div role="status" aria-live="polite" className="space-y-6 p-4 sm:p-6">
      <div className="h-32 animate-pulse rounded-3xl bg-[#e6ece9]" />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="h-28 animate-pulse rounded-2xl bg-[#e6ece9]" />
        ))}
      </div>
      <div className="h-72 animate-pulse rounded-3xl bg-[#e6ece9]" />
    </div>
  );
}
