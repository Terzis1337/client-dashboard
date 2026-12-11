import type { ReactNode } from 'react';

export const inputClass =
  'block w-full rounded-lg border-0 bg-surface px-3 py-2 text-sm text-fg shadow-sm ring-1 ring-line-strong placeholder:text-fg-subtle focus:ring-2 focus:ring-indigo-500 focus:outline-none aria-[invalid=true]:ring-red-500';

interface FieldProps {
  label: string;
  htmlFor: string;
  error?: string;
  children: ReactNode;
}

/** Label + input + error message, so every form looks and behaves the same. */
export function Field({ label, htmlFor, error, children }: FieldProps) {
  return (
    <div>
      <label htmlFor={htmlFor} className="mb-1 block text-sm font-medium text-fg-muted">
        {label}
      </label>
      {children}
      {error && (
        <p className="mt-1 text-sm text-red-600 dark:text-red-400" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
