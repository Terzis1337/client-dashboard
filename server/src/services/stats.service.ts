import type { Prisma, Role } from '@prisma/client';
import { prisma } from '../lib/prisma';

interface AuthUser {
  id: string;
  role: Role;
}

const MONTHS_BACK = 12;

/** Dashboard numbers for the current user (admins see everything). */
export async function getDashboardStats(user: AuthUser) {
  const isAdmin = user.role === 'ADMIN';
  const clientScope: Prisma.ClientWhereInput = isAdmin ? {} : { ownerId: user.id };
  const projectScope: Prisma.ProjectWhereInput = isAdmin ? {} : { client: { ownerId: user.id } };

  const now = new Date();
  const firstMonth = new Date(now.getFullYear(), now.getMonth() - (MONTHS_BACK - 1), 1);

  const [statusGroups, projectTotals, activeProjects, recentlyCreated, recentClients] = await Promise.all([
    prisma.client.groupBy({
      by: ['status'],
      where: clientScope,
      _count: { _all: true },
    }),
    prisma.project.aggregate({
      where: projectScope,
      _count: { _all: true },
      _sum: { budget: true },
    }),
    prisma.project.count({ where: { ...projectScope, status: 'IN_PROGRESS' } }),
    prisma.client.findMany({
      where: { ...clientScope, createdAt: { gte: firstMonth } },
      select: { createdAt: true },
    }),
    prisma.client.findMany({
      where: clientScope,
      orderBy: { createdAt: 'desc' },
      take: 5,
      select: { id: true, name: true, company: true, status: true, createdAt: true },
    }),
  ]);

  // Always return all three statuses, even when a count is 0
  const clientsByStatus = (['ACTIVE', 'LEAD', 'INACTIVE'] as const).map((status) => ({
    status,
    count: statusGroups.find((group) => group.status === status)?._count._all ?? 0,
  }));

  // One bucket per month for the last 12 months, including empty months
  const clientsPerMonth = Array.from({ length: MONTHS_BACK }, (_, i) => {
    const date = new Date(firstMonth.getFullYear(), firstMonth.getMonth() + i, 1);
    return {
      month: `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`,
      label: date.toLocaleString('en-US', { month: 'short' }),
      count: 0,
    };
  });
  for (const { createdAt } of recentlyCreated) {
    const index =
      (createdAt.getFullYear() - firstMonth.getFullYear()) * 12 + (createdAt.getMonth() - firstMonth.getMonth());
    if (index >= 0 && index < MONTHS_BACK) clientsPerMonth[index].count += 1;
  }

  const totalClients = clientsByStatus.reduce((sum, item) => sum + item.count, 0);

  return {
    totals: {
      clients: totalClients,
      activeClients: clientsByStatus.find((item) => item.status === 'ACTIVE')?.count ?? 0,
      projects: projectTotals._count._all,
      activeProjects,
      totalBudget: Number(projectTotals._sum.budget ?? 0),
    },
    clientsByStatus,
    clientsPerMonth,
    recentClients,
  };
}
