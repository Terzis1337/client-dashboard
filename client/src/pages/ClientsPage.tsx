import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router';
import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { clientsApi } from '../api/clients';
import { useDebounce } from '../hooks/useDebounce';
import { StatusBadge } from '../components/StatusBadge';
import { Button, buttonStyles } from '../components/ui/Button';
import { ErrorAlert } from '../components/ui/Alert';
import { PageSpinner, Spinner } from '../components/ui/Spinner';
import { inputClass } from '../components/ui/Field';
import type { Client, ClientStatus } from '../types';

const PAGE_SIZE = 10;

export function ClientsPage() {
  const queryClient = useQueryClient();

  // Filters live in the URL, so a filtered view can be bookmarked or shared
  const [searchParams, setSearchParams] = useSearchParams();
  const page = Math.max(1, Number(searchParams.get('page')) || 1);
  const status = (searchParams.get('status') ?? '') as ClientStatus | '';
  const search = searchParams.get('search') ?? '';

  const [searchInput, setSearchInput] = useState(search);
  const debouncedSearch = useDebounce(searchInput.trim(), 400);

  function updateParams(next: Record<string, string>) {
    setSearchParams((prev) => {
      const params = new URLSearchParams(prev);
      for (const [key, value] of Object.entries(next)) {
        if (value) params.set(key, value);
        else params.delete(key);
      }
      return params;
    });
  }

  // Apply the search once the user stops typing, and go back to page 1
  useEffect(() => {
    if (debouncedSearch !== search) updateParams({ search: debouncedSearch, page: '' });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedSearch]);

  const clientsQuery = useQuery({
    queryKey: ['clients', { page, status, search }],
    queryFn: () => clientsApi.list({ page, limit: PAGE_SIZE, status: status || undefined, search: search || undefined }),
    placeholderData: keepPreviousData, // keep the old page visible while the next one loads
  });

  const deleteClient = useMutation({
    mutationFn: clientsApi.remove,
    onSuccess: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: ['clients'] }),
        queryClient.invalidateQueries({ queryKey: ['stats'] }),
      ]),
  });

  function handleDelete(client: Client) {
    if (window.confirm(`Delete ${client.name}? This also deletes their projects.`)) {
      deleteClient.mutate(client.id);
    }
  }

  const data = clientsQuery.data;
  const hasFilters = Boolean(search || status);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold">Clients</h1>
          {data && <p className="text-sm text-fg-subtle">{data.meta.total} total</p>}
        </div>
        <Link
          to="/clients/new"
          className={buttonStyles('primary')}
        >
          Add client
        </Link>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row">
        <input
          type="search"
          placeholder="Search by name, email or company…"
          aria-label="Search clients"
          className={`${inputClass} sm:max-w-sm`}
          value={searchInput}
          onChange={(e) => setSearchInput(e.target.value)}
        />
        <select
          aria-label="Filter by status"
          className={`${inputClass} sm:w-44`}
          value={status}
          onChange={(e) => updateParams({ status: e.target.value, page: '' })}
        >
          <option value="">All statuses</option>
          <option value="ACTIVE">Active</option>
          <option value="LEAD">Lead</option>
          <option value="INACTIVE">Inactive</option>
        </select>
        {clientsQuery.isFetching && !clientsQuery.isLoading && (
          <span className="self-center text-accent">
            <Spinner className="h-4 w-4" />
          </span>
        )}
      </div>

      {deleteClient.error && <ErrorAlert>Could not delete client: {deleteClient.error.message}</ErrorAlert>}

      {clientsQuery.isLoading ? (
        <PageSpinner />
      ) : clientsQuery.isError ? (
        <ErrorAlert onRetry={() => clientsQuery.refetch()}>{clientsQuery.error.message}</ErrorAlert>
      ) : data && data.items.length === 0 ? (
        <div className="rounded-xl bg-surface py-16 text-center ring-1 ring-line">
          <p className="font-medium">{hasFilters ? 'No clients match your filters' : 'No clients yet'}</p>
          <p className="mt-1 text-sm text-fg-subtle">
            {hasFilters ? 'Try a different search or status.' : 'Add your first client to get started.'}
          </p>
        </div>
      ) : data ? (
        <>
          <div className="overflow-x-auto rounded-xl bg-surface shadow-sm ring-1 ring-line">
            <table className="min-w-full divide-y divide-line text-sm">
              <thead className="bg-surface-muted text-left text-xs font-semibold uppercase tracking-wide text-fg-subtle">
                <tr>
                  <th className="px-4 py-3">Name</th>
                  <th className="hidden px-4 py-3 md:table-cell">Company</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="hidden px-4 py-3 lg:table-cell">Projects</th>
                  <th className="px-4 py-3 text-right">
                    <span className="sr-only">Actions</span>
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {data.items.map((client) => (
                  <tr key={client.id} className="hover:bg-surface-muted">
                    <td className="px-4 py-3">
                      <Link to={`/clients/${client.id}`} className="font-medium hover:text-accent hover:underline">
                        {client.name}
                      </Link>
                      <p className="text-fg-subtle">{client.email}</p>
                    </td>
                    <td className="hidden px-4 py-3 text-fg-muted md:table-cell">{client.company ?? '—'}</td>
                    <td className="px-4 py-3">
                      <StatusBadge status={client.status} />
                    </td>
                    <td className="hidden px-4 py-3 text-fg-muted lg:table-cell">{client._count?.projects ?? 0}</td>
                    <td className="whitespace-nowrap px-4 py-3 text-right">
                      <Link to={`/clients/${client.id}/edit`} className="font-medium text-accent hover:underline">
                        Edit
                      </Link>
                      <button
                        onClick={() => handleDelete(client)}
                        disabled={deleteClient.isPending && deleteClient.variables === client.id}
                        className="ml-4 font-medium text-red-600 hover:underline dark:text-red-400 disabled:opacity-50"
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="flex items-center justify-between text-sm">
            <p className="text-fg-muted">
              Page {data.meta.page} of {data.meta.totalPages}
            </p>
            <div className="flex gap-2">
              <Button
                variant="secondary"
                disabled={page <= 1}
                onClick={() => updateParams({ page: String(page - 1) })}
              >
                Previous
              </Button>
              <Button
                variant="secondary"
                disabled={page >= data.meta.totalPages}
                onClick={() => updateParams({ page: String(page + 1) })}
              >
                Next
              </Button>
            </div>
          </div>
        </>
      ) : null}
    </div>
  );
}
