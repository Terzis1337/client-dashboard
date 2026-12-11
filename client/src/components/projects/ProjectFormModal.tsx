import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { projectsApi } from '../../api/projects';
import { ApiError } from '../../api/http';
import {
  emptyProjectForm,
  projectFormSchema,
  toProjectFormValues,
  type ProjectFormValues,
} from '../../features/projects/schemas';
import { Modal } from '../ui/Modal';
import { Field, inputClass } from '../ui/Field';
import { Button } from '../ui/Button';
import { ErrorAlert } from '../ui/Alert';
import type { Project } from '../../types';

interface ProjectFormModalProps {
  open: boolean;
  onClose: () => void;
  clientId: string;
  /** When set, the form edits this project; otherwise it creates a new one. */
  project?: Project;
}

export function ProjectFormModal({ open, onClose, clientId, project }: ProjectFormModalProps) {
  const queryClient = useQueryClient();
  const isEdit = Boolean(project);

  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors },
  } = useForm<ProjectFormValues>({
    resolver: zodResolver(projectFormSchema),
    defaultValues: emptyProjectForm,
  });

  const save = useMutation({
    mutationFn: (values: ProjectFormValues) =>
      project ? projectsApi.update(project.id, values) : projectsApi.create(clientId, values),
    onSuccess: async () => {
      // Client detail, client list (project counts) and dashboard totals all change
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['clients'] }),
        queryClient.invalidateQueries({ queryKey: ['stats'] }),
      ]);
      onClose();
    },
    onError: (error) => {
      if (error instanceof ApiError && error.fieldErrors) {
        for (const [field, messages] of Object.entries(error.fieldErrors)) {
          setError(field as keyof ProjectFormValues, { message: messages[0] });
        }
      }
    },
  });

  // Start from a clean form every time the dialog opens
  const { reset: resetMutation } = save;
  useEffect(() => {
    if (open) {
      reset(project ? toProjectFormValues(project) : emptyProjectForm);
      resetMutation();
    }
  }, [open, project, reset, resetMutation]);

  return (
    <Modal open={open} onClose={onClose} title={isEdit ? 'Edit project' : 'New project'}>
      <form onSubmit={handleSubmit((values) => save.mutate(values))} className="space-y-4" noValidate>
        {save.error && !(save.error instanceof ApiError && save.error.fieldErrors) && (
          <ErrorAlert>{save.error.message}</ErrorAlert>
        )}

        <Field label="Title *" htmlFor="project-title" error={errors.title?.message}>
          <input
            id="project-title"
            autoFocus
            className={inputClass}
            aria-invalid={!!errors.title}
            {...register('title')}
          />
        </Field>

        <div className="grid gap-4 sm:grid-cols-3">
          <Field label="Status" htmlFor="project-status" error={errors.status?.message}>
            <select id="project-status" className={inputClass} {...register('status')}>
              <option value="PLANNED">Planned</option>
              <option value="IN_PROGRESS">In progress</option>
              <option value="COMPLETED">Completed</option>
              <option value="CANCELLED">Cancelled</option>
            </select>
          </Field>

          <Field label="Budget (€)" htmlFor="project-budget" error={errors.budget?.message}>
            <input
              id="project-budget"
              inputMode="decimal"
              placeholder="e.g. 2500"
              className={inputClass}
              aria-invalid={!!errors.budget}
              {...register('budget')}
            />
          </Field>

          <Field label="Deadline" htmlFor="project-deadline" error={errors.deadline?.message}>
            <input
              id="project-deadline"
              type="date"
              className={inputClass}
              aria-invalid={!!errors.deadline}
              {...register('deadline')}
            />
          </Field>
        </div>

        <Field label="Description" htmlFor="project-description" error={errors.description?.message}>
          <textarea
            id="project-description"
            rows={3}
            className={inputClass}
            aria-invalid={!!errors.description}
            {...register('description')}
          />
        </Field>

        <div className="flex justify-end gap-3 pt-2">
          <Button type="button" variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" isLoading={save.isPending}>
            {isEdit ? 'Save changes' : 'Add project'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
