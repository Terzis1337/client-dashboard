import { useEffect } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { clientsApi } from '../api/clients';
import { ApiError } from '../api/http';
import { clientFormSchema, emptyClientForm, type ClientFormValues } from '../features/clients/schemas';
import { Field, inputClass } from '../components/ui/Field';
import { Button } from '../components/ui/Button';
import { ErrorAlert } from '../components/ui/Alert';
import { Spinner } from '../components/ui/Spinner';
import type { Client } from '../types';

function toFormValues(client: Client): ClientFormValues {
  return {
    name: client.name,
    email: client.email,
    phone: client.phone ?? '',
    company: client.company ?? '',
    status: client.status,
    notes: client.notes ?? '',
  };
}

/** Handles both /clients/new and /clients/:id/edit. */
export function ClientFormPage() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const clientQuery = useQuery({
    queryKey: ['clients', id],
    queryFn: () => clientsApi.get(id!),
    enabled: isEdit,
  });

  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isDirty },
  } = useForm<ClientFormValues>({
    resolver: zodResolver(clientFormSchema),
    defaultValues: emptyClientForm,
  });

  // Fill the form once the client has loaded
  useEffect(() => {
    if (clientQuery.data) reset(toFormValues(clientQuery.data));
  }, [clientQuery.data, reset]);

  const save = useMutation({
    mutationFn: (values: ClientFormValues) => (isEdit ? clientsApi.update(id!, values) : clientsApi.create(values)),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['clients'] });
      navigate('/clients');
    },
    onError: (error) => {
      // Map server-side validation errors onto the matching fields
      if (error instanceof ApiError && error.fieldErrors) {
        for (const [field, messages] of Object.entries(error.fieldErrors)) {
          setError(field as keyof ClientFormValues, { message: messages[0] });
        }
      }
    },
  });

  if (isEdit && clientQuery.isLoading) {
    return (
      <div className="flex justify-center py-16 text-indigo-600">
        <Spinner className="h-8 w-8" />
      </div>
    );
  }

  if (isEdit && clientQuery.isError) {
    return <ErrorAlert onRetry={() => clientQuery.refetch()}>{clientQuery.error.message}</ErrorAlert>;
  }

  return (
    <div className="mx-auto max-w-2xl">
      <Link to="/clients" className="text-sm font-medium text-indigo-600 hover:underline">
        ← Back to clients
      </Link>
      <h1 className="mt-2 text-2xl font-semibold">{isEdit ? 'Edit client' : 'New client'}</h1>

      <form
        onSubmit={handleSubmit((values) => save.mutate(values))}
        className="mt-6 space-y-5 rounded-xl bg-white p-6 shadow-sm ring-1 ring-slate-200"
        noValidate
      >
        {save.error && !(save.error instanceof ApiError && save.error.fieldErrors) && (
          <ErrorAlert>{save.error.message}</ErrorAlert>
        )}

        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Name *" htmlFor="name" error={errors.name?.message}>
            <input id="name" className={inputClass} aria-invalid={!!errors.name} {...register('name')} />
          </Field>

          <Field label="Email *" htmlFor="email" error={errors.email?.message}>
            <input id="email" type="email" className={inputClass} aria-invalid={!!errors.email} {...register('email')} />
          </Field>

          <Field label="Phone" htmlFor="phone" error={errors.phone?.message}>
            <input id="phone" type="tel" className={inputClass} aria-invalid={!!errors.phone} {...register('phone')} />
          </Field>

          <Field label="Company" htmlFor="company" error={errors.company?.message}>
            <input id="company" className={inputClass} aria-invalid={!!errors.company} {...register('company')} />
          </Field>

          <Field label="Status" htmlFor="status" error={errors.status?.message}>
            <select id="status" className={inputClass} {...register('status')}>
              <option value="LEAD">Lead</option>
              <option value="ACTIVE">Active</option>
              <option value="INACTIVE">Inactive</option>
            </select>
          </Field>
        </div>

        <Field label="Notes" htmlFor="notes" error={errors.notes?.message}>
          <textarea id="notes" rows={4} className={inputClass} aria-invalid={!!errors.notes} {...register('notes')} />
        </Field>

        <div className="flex justify-end gap-3">
          <Link
            to="/clients"
            className="inline-flex rounded-lg bg-white px-4 py-2 text-sm font-medium text-slate-700 ring-1 ring-slate-300 hover:bg-slate-50"
          >
            Cancel
          </Link>
          <Button type="submit" isLoading={save.isPending} disabled={isEdit && !isDirty}>
            {isEdit ? 'Save changes' : 'Create client'}
          </Button>
        </div>
      </form>
    </div>
  );
}
