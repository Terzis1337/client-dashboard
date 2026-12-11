import { z } from 'zod';
import type { Project } from '../../types';

export const projectFormSchema = z.object({
  title: z.string().trim().min(2, 'Title must be at least 2 characters').max(150, 'Title is too long'),
  description: z.string().trim().max(2000, 'Description can be up to 2000 characters'),
  status: z.enum(['PLANNED', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED']),
  budget: z
    .string()
    .trim()
    .refine((value) => value === '' || (Number.isFinite(Number(value)) && Number(value) >= 0), {
      message: 'Enter a positive number',
    }),
  deadline: z.string(),
});

export type ProjectFormValues = z.infer<typeof projectFormSchema>;

export const emptyProjectForm: ProjectFormValues = {
  title: '',
  description: '',
  status: 'PLANNED',
  budget: '',
  deadline: '',
};

export function toProjectFormValues(project: Project): ProjectFormValues {
  return {
    title: project.title,
    description: project.description ?? '',
    status: project.status,
    budget: project.budget !== null ? String(Number(project.budget)) : '',
    deadline: project.deadline ? project.deadline.slice(0, 10) : '',
  };
}
