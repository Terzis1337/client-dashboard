import { Prisma, type Role } from '@prisma/client';
import { prisma } from '../lib/prisma';
import { AppError } from '../utils/AppError';
import type { ClientInput, ClientListQuery } from '../schemas/client.schema';

interface AuthUser {
  id: string;
  role: Role;
}

/** Admins see every client; regular users only see their own. */
function ownershipScope(user: AuthUser): Prisma.ClientWhereInput {
  return user.role === 'ADMIN' ? {} : { ownerId: user.id };
}

export async function listClients(user: AuthUser, query: ClientListQuery) {
  const { search, status, page, limit, sortBy, order } = query;

  const where: Prisma.ClientWhereInput = {
    ...ownershipScope(user),
    ...(status && { status }),
    ...(search && {
      OR: [
        { name: { contains: search, mode: 'insensitive' } },
        { email: { contains: search, mode: 'insensitive' } },
        { company: { contains: search, mode: 'insensitive' } },
      ],
    }),
  };

  const [items, total] = await prisma.$transaction([
    prisma.client.findMany({
      where,
      orderBy: { [sortBy]: order } as Prisma.ClientOrderByWithRelationInput,
      skip: (page - 1) * limit,
      take: limit,
      include: { _count: { select: { projects: true } } },
    }),
    prisma.client.count({ where }),
  ]);

  return {
    items,
    meta: { page, limit, total, totalPages: Math.max(1, Math.ceil(total / limit)) },
  };
}

export async function getClient(user: AuthUser, id: string) {
  // Scoped lookup: another user's client returns 404, so we don't leak that it exists
  const client = await prisma.client.findFirst({
    where: { id, ...ownershipScope(user) },
    include: { projects: { orderBy: { createdAt: 'desc' } } },
  });
  if (!client) {
    throw AppError.notFound('Client not found');
  }
  return client;
}

export async function createClient(user: AuthUser, input: ClientInput) {
  return prisma.client.create({ data: { ...input, ownerId: user.id } });
}

async function assertCanAccess(user: AuthUser, id: string) {
  const exists = await prisma.client.findFirst({
    where: { id, ...ownershipScope(user) },
    select: { id: true },
  });
  if (!exists) {
    throw AppError.notFound('Client not found');
  }
}

export async function updateClient(user: AuthUser, id: string, input: ClientInput) {
  await assertCanAccess(user, id);
  return prisma.client.update({ where: { id }, data: input });
}

export async function deleteClient(user: AuthUser, id: string) {
  await assertCanAccess(user, id);
  await prisma.client.delete({ where: { id } });
}
