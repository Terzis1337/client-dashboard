interface StatCardProps {
  label: string;
  value: string;
  hint?: string;
}

export function StatCard({ label, value, hint }: StatCardProps) {
  return (
    <div className="rounded-xl bg-surface p-5 shadow-sm ring-1 ring-line">
      <p className="text-sm font-medium text-fg-subtle">{label}</p>
      <p className="mt-2 text-3xl font-semibold tracking-tight tabular-nums">{value}</p>
      {hint && <p className="mt-1 text-sm text-fg-subtle">{hint}</p>}
    </div>
  );
}
