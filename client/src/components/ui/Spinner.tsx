export function Spinner({ className = 'h-5 w-5' }: { className?: string }) {
  return (
    <span
      role="status"
      aria-label="Loading"
      className={`inline-block animate-spin rounded-full border-2 border-current border-r-transparent ${className}`}
    />
  );
}

/** Centred spinner for a section of a page. */
export function PageSpinner() {
  return (
    <div className="flex justify-center py-16 text-accent">
      <Spinner className="h-8 w-8" />
    </div>
  );
}

export function FullPageSpinner() {
  return (
    <div className="flex min-h-screen items-center justify-center text-accent">
      <Spinner className="h-8 w-8" />
    </div>
  );
}
