interface ChartTooltipProps {
  active?: boolean;
  label?: string | number;
  payload?: ReadonlyArray<{ value?: unknown }>;
  unit: string;
}

/** Small tooltip in the app's style: label on top, value + unit below. */
export function ChartTooltip({ active, label, payload, unit }: ChartTooltipProps) {
  if (!active || !payload?.length) return null;
  const value = Number(payload[0].value ?? 0);

  return (
    <div className="rounded-lg bg-white px-3 py-2 text-sm shadow-md ring-1 ring-slate-200">
      <p className="font-medium text-slate-900">{label}</p>
      <p className="text-slate-600 tabular-nums">
        {value} {value === 1 ? unit : `${unit}s`}
      </p>
    </div>
  );
}
