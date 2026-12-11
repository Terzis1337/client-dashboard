export type Role = 'ADMIN' | 'USER';
export type ClientStatus = 'LEAD' | 'ACTIVE' | 'INACTIVE';

export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
  createdAt: string;
}

export interface Project {
  id: string;
  title: string;
  description: string | null;
  status: 'PLANNED' | 'IN_PROGRESS' | 'COMPLETED' | 'CANCELLED';
  budget: string | null; // Prisma Decimal is serialised as a string
  deadline: string | null;
  createdAt: string;
}

export interface Client {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  company: string | null;
  status: ClientStatus;
  notes: string | null;
  ownerId: string;
  createdAt: string;
  updatedAt: string;
  _count?: { projects: number };
  projects?: Project[];
}

export interface Paginated<T> {
  items: T[];
  meta: { page: number; limit: number; total: number; totalPages: number };
}
