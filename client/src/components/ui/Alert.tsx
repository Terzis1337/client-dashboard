import type { ReactNode } from 'react';

export function ErrorAlert({ children, onRetry }: { children: ReactNode; onRetry?: () => void }) {
  return (
    <div
      className="flex items-center justify-between gap-4 rounded-lg bg-red-50 p-4 text-sm text-red-700 ring-1 ring-red-200 dark:bg-red-500/10 dark:text-red-300 dark:ring-red-500/30"
      role="alert"
    >
      <span>{children}</span>
      {onRetry && (
        <button onClick={onRetry} className="font-medium underline hover:no-underline">
          Try again
        </button>
      )}
    </div>
  );
}
