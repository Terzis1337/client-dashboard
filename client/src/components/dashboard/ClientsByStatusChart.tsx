import { Bar, BarChart, LabelList, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import type { DashboardStats } from '../../api/stats';
import { axisTick, chartColors } from './chartTheme';
import { ChartTooltip } from './ChartTooltip';

const statusLabels = { ACTIVE: 'Active', LEAD: 'Lead', INACTIVE: 'Inactive' } as const;

export function ClientsByStatusChart({ data }: { data: DashboardStats['clientsByStatus'] }) {
  const rows = data.map((item) => ({ ...item, label: statusLabels[item.status] }));

  return (
    <figure>
      <div className="h-64" aria-hidden="true">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={rows} layout="vertical" margin={{ top: 8, right: 40, bottom: 0, left: 8 }}>
            <XAxis type="number" hide allowDecimals={false} />
            <YAxis type="category" dataKey="label" tick={axisTick} tickLine={false} axisLine={false} width={64} />
            <Tooltip
              cursor={{ fill: chartColors.cursor }}
              content={({ active, label, payload }) => (
                <ChartTooltip active={active} label={label} payload={payload} unit="client" />
              )}
            />
            <Bar dataKey="count" fill={chartColors.series} radius={[0, 4, 4, 0]} maxBarSize={28}>
              {/* Direct labels: the exact count sits at the end of each bar */}
              <LabelList dataKey="count" position="right" fill={chartColors.label} fontSize={12} />
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      <table className="sr-only">
        <caption>Clients by status</caption>
        <thead>
          <tr>
            <th>Status</th>
            <th>Clients</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.status}>
              <td>{row.label}</td>
              <td>{row.count}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </figure>
  );
}
