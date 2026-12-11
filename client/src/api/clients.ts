import { http } from './http';
import type { Client, ClientStatus, Paginated } from '../types';

export interface ClientListParams {
  page?: number;
  limit?: number;
  search?: string;
  status?: ClientStatus;
  sortBy?: 'name' | 'company' | 'createdAt';
  order?: 'asc' | 'desc';
}

export interface ClientInput {
  name: string;
  email: string;
  phone?: string;
  company?: string;
  status: ClientStatus;
  notes?: string;
}

function toQueryString(params: ClientListParams) {
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== '') search.set(key, String(value));
  }
  const qs = search.toString();
  return qs ? `?${qs}` : '';
}

export const clientsApi = {
  list: (params: ClientListParams = {}) => http<Paginated<Client>>(`/api/clients${toQueryString(params)}`),
  get: (id: string) => http<Client>(`/api/clients/${id}`),
  create: (input: ClientInput) => http<Client>('/api/clients', { method: 'POST', body: JSON.stringify(input) }),
  update: (id: string, input: ClientInput) =>
    http<Client>(`/api/clients/${id}`, { method: 'PUT', body: JSON.stringify(input) }),
  remove: (id: string) => http<void>(`/api/clients/${id}`, { method: 'DELETE' }),
};
