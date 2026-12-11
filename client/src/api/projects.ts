import { http } from './http';
import type { Project } from '../types';

export interface ProjectInput {
  title: string;
  description: string;
  status: Project['status'];
  budget: string; // "" means no budget
  deadline: string; // "YYYY-MM-DD" or "" for no deadline
}

export const projectsApi = {
  create: (clientId: string, input: ProjectInput) =>
    http<Project>(`/api/clients/${clientId}/projects`, { method: 'POST', body: JSON.stringify(input) }),
  update: (id: string, input: ProjectInput) =>
    http<Project>(`/api/projects/${id}`, { method: 'PUT', body: JSON.stringify(input) }),
  remove: (id: string) => http<void>(`/api/projects/${id}`, { method: 'DELETE' }),
};
