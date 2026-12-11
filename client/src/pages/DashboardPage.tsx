import type { ReactNode } from 'react';
import { Link } from 'react-router';
import { useQuery } from '@tanstack/react-query';
import { statsApi } from '../api/stats';
import { useAuth } from '../features/auth/useAuth';
import { StatCard } from '../components/dashboard/StatCard';
import { ClientsPerMonthChart } from '../components/dashboard/ClientsPerMonthChart';
import { ClientsByStatusChart } from '../components/dashboard/ClientsByStatusChart';
import { StatusBadge } from '../components/StatusBadge';
import { ErrorAlert } from '../components/ui/Alert';
import { PageSpinner } from '../components/ui/Spinner';
import { formatCurrency, formatDate, formatNumber } from '../lib/format';


function Panel({ title, action, children }: { title: string; action?: ReactNode; children: ReactNode }) {
  return (
    <section className="rounded-xl bg-surface p-5 shadow-sm ring-1 ring-line">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="font-semibold">{title}</h2>
        {action}
      </div>
      {children}
    </section>
  );
}

export function DashboardPage() {
  const { user } = useAuth();
  const statsQuery = useQuery({ queryKey: ['stats', 'dashboard'], queryFn: statsApi.dashboard });

  const header = (
    <div>
      <h1 className="text-2xl font-semibold">Welcome back, {user?.name.split(' ')[0]}</h1>
      <p className="mt-1 text-fg-muted">
        {user?.role === 'ADMIN' ? "Here's an overview of all clients." : "Here's an overview of your clients."}
      </p>
    </div>
  );

  if (statsQuery.isLoading) {
    return (
      <div className="space-y-6">
        {header}
        <PageSpinner />
      </div>
    );
  }

  if (statsQuery.isError) {
    return (
      <div className="space-y-6">
        {header}
        <ErrorAlert onRetry={() => statsQuery.refetch()}>Could not load statistics: {statsQuery.error.message}</ErrorAlert>
      </div>
    );
  }

  const stats = statsQuery.data!;
  const { totals } = stats;

  return (
    <div className="space-y-6">
      {header}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Total clients" value={formatNumber(totals.clients)} hint={`${totals.activeClients} active`} />
        <StatCard label="Projects" value={formatNumber(totals.projects)} hint={`${totals.activeProjects} in progress`} />
        <StatCard
          label="Active rate"
          value={totals.clients ? `${Math.round((totals.activeClients / totals.clients) * 100)}%` : '–'}
          hint="of clients are active"
        />
        <StatCard label="Total budget" value={formatCurrency(totals.totalBudget)} hint="across all projects" />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <Panel title="New clients per month">
            <ClientsPerMonthChart data={stats.clientsPerMonth} />
          </Panel>
        </div>
        <Panel title="Clients by status">
          <ClientsByStatusChart data={stats.clientsByStatus} />
        </Panel>
      </div>

      <Panel
        title="Recently added"
        action={
          <Link to="/clients" className="text-sm font-medium text-accent hover:underline">
            View all
          </Link>
        }
      >
        {stats.recentClients.length === 0 ? (
          <p className="text-sm text-fg-subtle">No clients yet.</p>
        ) : (
          <ul className="divide-y divide-line">
            {stats.recentClients.map((client) => (
              <li key={client.id} className="flex items-center justify-between gap-4 py-3">
                <div className="min-w-0">
                  <Link to={`/clients/${client.id}`} className="font-medium hover:text-accent hover:underline">
                    {client.name}
                  </Link>
                  <p className="truncate text-sm text-fg-subtle">{client.company ?? 'No company'}</p>
                </div>
                <div className="flex shrink-0 items-center gap-3">
                  <span className="hidden text-sm text-fg-subtle sm:inline">
                    {formatDate(client.createdAt)}
                  </span>
                  <StatusBadge status={client.status} />
                </div>
              </li>
            ))}
          </ul>
        )}
      </Panel>
    </div>
  );
}
