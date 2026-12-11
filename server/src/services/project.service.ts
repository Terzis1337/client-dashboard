import type { Prisma, Role } from '@prisma/client';
import { prisma } from '../lib/prisma';
import { AppError } from '../utils/AppError';
import type { ProjectInput } from '../schemas/project.schema';

interface AuthUser {
  id: string;
  role: Role;
}

/** A project belongs to whoever owns its client. Admins can access all. */
function clientScope(user: AuthUser): Prisma.ClientWhereInput {
  return user.role === 'ADMIN' ? {} : { ownerId: user.id };
}

async function assertProjectAccess(user: AuthUser, id: string) {
  const project = await prisma.project.findFirst({
    where: { id, client: clientScope(user) },
    select: { id: true },
  });
  if (!project) {
    throw AppError.notFound('Project not found');
  }
}

export async function createProject(user: AuthUser, clientId: string, input: ProjectInput) {
  const client = await prisma.client.findFirst({
    where: { id: clientId, ...clientScope(user) },
    select: { id: true },
  });
  if (!client) {
    throw AppError.notFound('Client not found');
  }
  return prisma.project.create({ data: { ...input, clientId } });
}

export async function updateProject(user: AuthUser, id: string, input: ProjectInput) {
  await assertProjectAccess(user, id);
  return prisma.project.update({ where: { id }, data: input });
}

export async function deleteProject(user: AuthUser, id: string) {
  await assertProjectAccess(user, id);
  await prisma.project.delete({ where: { id } });
}
