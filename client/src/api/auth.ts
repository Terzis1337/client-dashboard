import { http } from './http';
import type { User } from '../types';

export interface LoginInput {
  email: string;
  password: string;
}

export interface RegisterInput extends LoginInput {
  name: string;
}

export const authApi = {
  me: () => http<{ user: User }>('/api/auth/me').then((r) => r.user),
  login: (input: LoginInput) =>
    http<{ user: User }>('/api/auth/login', { method: 'POST', body: JSON.stringify(input) }).then((r) => r.user),
  register: (input: RegisterInput) =>
    http<{ user: User }>('/api/auth/register', { method: 'POST', body: JSON.stringify(input) }).then((r) => r.user),
  logout: () => http<void>('/api/auth/logout', { method: 'POST' }),
};
