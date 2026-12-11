import bcrypt from 'bcryptjs';
import { prisma } from '../lib/prisma';
import { AppError } from '../utils/AppError';
import type { LoginInput, RegisterInput } from '../schemas/auth.schema';

/** Fields that are safe to send to the client (never the password hash). */
const publicUserSelect = {
  id: true,
  name: true,
  email: true,
  role: true,
  createdAt: true,
} as const;

export async function register(input: RegisterInput) {
  const existing = await prisma.user.findUnique({ where: { email: input.email } });
  if (existing) {
    throw AppError.conflict('An account with this email already exists');
  }

  const passwordHash = await bcrypt.hash(input.password, 10);
  return prisma.user.create({
    data: { name: input.name, email: input.email, passwordHash },
    select: publicUserSelect,
  });
}

export async function login(input: LoginInput) {
  const user = await prisma.user.findUnique({ where: { email: input.email } });

  // Same message for "no user" and "wrong password" so emails can't be enumerated
  const valid = user && (await bcrypt.compare(input.password, user.passwordHash));
  if (!user || !valid) {
    throw AppError.unauthorized('Invalid email or password');
  }

  const { passwordHash: _omit, updatedAt: _u, ...publicUser } = user;
  return publicUser;
}

export async function getUserById(id: string) {
  const user = await prisma.user.findUnique({ where: { id }, select: publicUserSelect });
  if (!user) {
    throw AppError.unauthorized('User no longer exists');
  }
  return user;
}
