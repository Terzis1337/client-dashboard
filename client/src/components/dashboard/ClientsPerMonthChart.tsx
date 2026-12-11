import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import type { DashboardStats } from '../../api/stats';
import { axisTick, chartColors } from './chartTheme';
import { ChartTooltip } from './ChartTooltip';

export function ClientsPerMonthChart({ data }: { data: DashboardStats['clientsPerMonth'] }) {
  return (
    <figure>
      <div className="h-64" aria-hidden="true">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: -16 }}>
            <CartesianGrid vertical={false} stroke={chartColors.grid} />
            <XAxis dataKey="label" tick={axisTick} tickLine={false} axisLine={{ stroke: chartColors.grid }} />
            <YAxis allowDecimals={false} tick={axisTick} tickLine={false} axisLine={false} />
            <Tooltip
              cursor={{ fill: chartColors.cursor }}
              content={({ active, label, payload }) => (
                <ChartTooltip active={active} label={label} payload={payload} unit="new client" />
              )}
            />
            <Bar dataKey="count" fill={chartColors.series} radius={[4, 4, 0, 0]} maxBarSize={28} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Same data as a table for screen readers */}
      <table className="sr-only">
        <caption>New clients per month</caption>
        <thead>
          <tr>
            <th>Month</th>
            <th>New clients</th>
          </tr>
        </thead>
        <tbody>
          {data.map((row) => (
            <tr key={row.month}>
              <td>{row.month}</td>
              <td>{row.count}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </figure>
  );
}
