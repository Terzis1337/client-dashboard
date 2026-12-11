import { http } from './http';
import type { ClientStatus } from '../types';

export interface DashboardStats {
  totals: {
    clients: number;
    activeClients: number;
    projects: number;
    activeProjects: number;
    totalBudget: number;
  };
  clientsByStatus: { status: ClientStatus; count: number }[];
  clientsPerMonth: { month: string; label: string; count: number }[];
  recentClients: { id: string; name: string; company: string | null; status: ClientStatus; createdAt: string }[];
}

export const statsApi = {
  dashboard: () => http<DashboardStats>('/api/stats/dashboard'),
};
