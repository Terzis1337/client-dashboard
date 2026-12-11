import type { ClientStatus } from '../types';

const styles: Record<ClientStatus, string> = {
  ACTIVE: 'bg-emerald-50 text-emerald-700 ring-emerald-600/20',
  LEAD: 'bg-amber-50 text-amber-700 ring-amber-600/20',
  INACTIVE: 'bg-slate-100 text-slate-600 ring-slate-500/20',
};

const labels: Record<ClientStatus, string> = {
  ACTIVE: 'Active',
  LEAD: 'Lead',
  INACTIVE: 'Inactive',
};

export function StatusBadge({ status }: { status: ClientStatus }) {
  return (
    <span className={`inline-flex rounded-full px-2 py-0.5 text-xs font-medium ring-1 ring-inset ${styles[status]}`}>
      {labels[status]}
    </span>
  );
}
