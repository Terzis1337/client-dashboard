import type { ButtonHTMLAttributes } from 'react';
import { Spinner } from './Spinner';

type Variant = 'primary' | 'secondary' | 'danger';

const variants: Record<Variant, string> = {
  primary: 'bg-indigo-600 text-white shadow-sm hover:bg-indigo-700 focus-visible:outline-indigo-500',
  secondary: 'bg-surface text-fg ring-1 ring-line-strong hover:bg-surface-muted focus-visible:outline-indigo-500',
  danger: 'bg-red-600 text-white shadow-sm hover:bg-red-700 focus-visible:outline-red-500',
};

/** Button classes, also used for <Link>s that should look like buttons. */
export function buttonStyles(variant: Variant = 'primary', className = '') {
  return `inline-flex items-center justify-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition focus-visible:outline-2 focus-visible:outline-offset-2 disabled:cursor-not-allowed disabled:opacity-60 ${variants[variant]} ${className}`;
}

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  isLoading?: boolean;
}

export function Button({ variant = 'primary', isLoading, disabled, className = '', children, ...props }: ButtonProps) {
  return (
    <button disabled={disabled || isLoading} className={buttonStyles(variant, className)} {...props}>
      {isLoading && <Spinner className="h-4 w-4" />}
      {children}
    </button>
  );
}
