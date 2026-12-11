import { useCallback, useState, type ReactNode } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { clientsApi } from '../api/clients';
import { projectsApi } from '../api/projects';
import { ProjectStatusBadge, StatusBadge } from '../components/StatusBadge';
import { ProjectFormModal } from '../components/projects/ProjectFormModal';
import { Button, buttonStyles } from '../components/ui/Button';
import { ErrorAlert } from '../components/ui/Alert';
import { PageSpinner } from '../components/ui/Spinner';
import { formatCurrency, formatDate } from '../lib/format';
import type { Project } from '../types';

function Detail({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div>
      <dt className="text-sm text-fg-subtle">{label}</dt>
      <dd className="mt-0.5 text-sm font-medium break-words">{children}</dd>
    </div>
  );
}

export function ClientDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  // Which project dialog is open: none, "new", or editing a specific project
  const [dialog, setDialog] = useState<{ open: boolean; project?: Project }>({ open: false });
  const closeDialog = useCallback(() => setDialog({ open: false }), []);

  const clientQuery = useQuery({
    queryKey: ['clients', id],
    queryFn: () => clientsApi.get(id!),
  });

  const invalidate = () =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: ['clients'] }),
      queryClient.invalidateQueries({ queryKey: ['stats'] }),
    ]);

  const deleteClient = useMutation({
    mutationFn: () => clientsApi.remove(id!),
    onSuccess: async () => {
      queryClient.removeQueries({ queryKey: ['clients', id] });
      await invalidate();
      navigate('/clients');
    },
  });

  const deleteProject = useMutation({
    mutationFn: projectsApi.remove,
    onSuccess: invalidate,
  });

  if (clientQuery.isLoading) return <PageSpinner />;
  if (clientQuery.isError) {
    return <ErrorAlert onRetry={() => clientQuery.refetch()}>{clientQuery.error.message}</ErrorAlert>;
  }

  const client = clientQuery.data!;
  const projects = client.projects ?? [];
  const totalBudget = projects.reduce((sum, project) => sum + Number(project.budget ?? 0), 0);

  function handleDeleteClient() {
    if (window.confirm(`Delete ${client.name}? This also deletes their ${projects.length} project(s).`)) {
      deleteClient.mutate();
    }
  }

  function handleDeleteProject(project: Project) {
    if (window.confirm(`Delete the project "${project.title}"?`)) {
      deleteProject.mutate(project.id);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <Link to="/clients" className="text-sm font-medium text-accent hover:underline">
          ← Back to clients
        </Link>
        <div className="mt-2 flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-2xl font-semibold">{client.name}</h1>
            <StatusBadge status={client.status} />
          </div>
          <div className="flex gap-3">
            <Link to={`/clients/${client.id}/edit`} className={buttonStyles('secondary')}>
              Edit
            </Link>
            <Button variant="danger" onClick={handleDeleteClient} isLoading={deleteClient.isPending}>
              Delete
            </Button>
          </div>
        </div>
      </div>

      {deleteClient.error && <ErrorAlert>Could not delete client: {deleteClient.error.message}</ErrorAlert>}

      <div className="grid gap-6 lg:grid-cols-3">
        <section className="rounded-xl bg-surface p-5 shadow-sm ring-1 ring-line">
          <h2 className="mb-4 font-semibold">Contact details</h2>
          <dl className="space-y-4">
            <Detail label="Email">
              <a href={`mailto:${client.email}`} className="text-accent hover:underline">
                {client.email}
              </a>
            </Detail>
            <Detail label="Phone">{client.phone ?? '—'}</Detail>
            <Detail label="Company">{client.company ?? '—'}</Detail>
            <Detail label="Client since">{formatDate(client.createdAt)}</Detail>
            {client.notes && (
              <Detail label="Notes">
                <span className="font-normal whitespace-pre-line text-fg-muted">{client.notes}</span>
              </Detail>
            )}
          </dl>
        </section>

        <section className="rounded-xl bg-surface p-5 shadow-sm ring-1 ring-line lg:col-span-2">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-semibold">Projects</h2>
              <p className="text-sm text-fg-subtle">
                {projects.length} {projects.length === 1 ? 'project' : 'projects'} · {formatCurrency(totalBudget)} total
                budget
              </p>
            </div>
            <Button onClick={() => setDialog({ open: true })}>Add project</Button>
          </div>

          {deleteProject.error && (
            <div className="mb-4">
              <ErrorAlert>Could not delete project: {deleteProject.error.message}</ErrorAlert>
            </div>
          )}

          {projects.length === 0 ? (
            <div className="rounded-lg border border-dashed border-line-strong py-10 text-center">
              <p className="font-medium">No projects yet</p>
              <p className="mt-1 text-sm text-fg-subtle">Add the first project for this client.</p>
            </div>
          ) : (
            <ul className="divide-y divide-line">
              {projects.map((project) => (
                <li key={project.id} className="flex flex-col gap-3 py-4 sm:flex-row sm:items-start sm:justify-between">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="font-medium">{project.title}</p>
                      <ProjectStatusBadge status={project.status} />
                    </div>
                    <p className="mt-1 text-sm text-fg-subtle">
                      {project.budget !== null ? formatCurrency(project.budget) : 'No budget'}
                      {' · '}
                      {project.deadline ? `Due ${formatDate(project.deadline)}` : 'No deadline'}
                    </p>
                    {project.description && (
                      <p className="mt-1 line-clamp-2 text-sm text-fg-muted">{project.description}</p>
                    )}
                  </div>
                  <div className="flex shrink-0 gap-4 text-sm">
                    <button
                      onClick={() => setDialog({ open: true, project })}
                      className="font-medium text-accent hover:underline"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => handleDeleteProject(project)}
                      disabled={deleteProject.isPending && deleteProject.variables === project.id}
                      className="font-medium text-red-600 hover:underline dark:text-red-400 disabled:opacity-50 dark:text-red-400"
                    >
                      Delete
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      <ProjectFormModal open={dialog.open} project={dialog.project} clientId={client.id} onClose={closeDialog} />
    </div>
  );
}
