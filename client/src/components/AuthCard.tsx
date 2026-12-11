import type { ReactNode } from 'react';
import { ThemeToggle } from './ThemeToggle';

export function AuthCard({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="relative flex min-h-screen items-center justify-center px-4 py-12">
      <div className="absolute top-4 right-4">
        <ThemeToggle />
      </div>
      <div className="w-full max-w-sm">
        <p className="mb-2 text-center text-2xl font-semibold text-accent">ClientDesk</p>
        <h1 className="mb-8 text-center text-lg text-fg-muted">{title}</h1>
        <div className="rounded-xl bg-surface p-6 shadow-sm ring-1 ring-line">{children}</div>
      </div>
    </div>
  );
}
