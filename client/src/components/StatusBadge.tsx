import type { ClientStatus, Project } from '../types';

const badgeBase = 'inline-flex shrink-0 rounded-full px-2 py-0.5 text-xs font-medium ring-1 ring-inset';

const clientStyles: Record<ClientStatus, string> = {
  ACTIVE: 'bg-emerald-50 text-emerald-700 ring-emerald-600/20 dark:bg-emerald-500/10 dark:text-emerald-300 dark:ring-emerald-500/30',
  LEAD: 'bg-amber-50 text-amber-700 ring-amber-600/20 dark:bg-amber-500/10 dark:text-amber-300 dark:ring-amber-500/30',
  INACTIVE: 'bg-slate-100 text-slate-600 ring-slate-500/20 dark:bg-slate-500/10 dark:text-slate-300 dark:ring-slate-500/30',
};

const clientLabels: Record<ClientStatus, string> = {
  ACTIVE: 'Active',
  LEAD: 'Lead',
  INACTIVE: 'Inactive',
};

export function StatusBadge({ status }: { status: ClientStatus }) {
  return <span className={`${badgeBase} ${clientStyles[status]}`}>{clientLabels[status]}</span>;
}

type ProjectStatus = Project['status'];

const projectStyles: Record<ProjectStatus, string> = {
  PLANNED: 'bg-sky-50 text-sky-700 ring-sky-600/20 dark:bg-sky-500/10 dark:text-sky-300 dark:ring-sky-500/30',
  IN_PROGRESS: 'bg-indigo-50 text-indigo-700 ring-indigo-600/20 dark:bg-indigo-500/10 dark:text-indigo-300 dark:ring-indigo-500/30',
  COMPLETED: 'bg-emerald-50 text-emerald-700 ring-emerald-600/20 dark:bg-emerald-500/10 dark:text-emerald-300 dark:ring-emerald-500/30',
  CANCELLED: 'bg-slate-100 text-slate-600 ring-slate-500/20 dark:bg-slate-500/10 dark:text-slate-300 dark:ring-slate-500/30',
};

export const projectStatusLabels: Record<ProjectStatus, string> = {
  PLANNED: 'Planned',
  IN_PROGRESS: 'In progress',
  COMPLETED: 'Completed',
  CANCELLED: 'Cancelled',
};

export function ProjectStatusBadge({ status }: { status: ProjectStatus }) {
  return <span className={`${badgeBase} ${projectStyles[status]}`}>{projectStatusLabels[status]}</span>;
}
