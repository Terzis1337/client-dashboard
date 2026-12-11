import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Link, useLocation } from 'react-router';
import { useLogin } from '../features/auth/useAuth';
import { loginSchema, type LoginValues } from '../features/auth/schemas';
import { AuthCard } from '../components/AuthCard';
import { Field, inputClass } from '../components/ui/Field';
import { Button } from '../components/ui/Button';
import { ErrorAlert } from '../components/ui/Alert';

const DEMO_CREDENTIALS: LoginValues = { email: 'demo@example.com', password: 'demo1234' };

export function LoginPage() {
  const login = useLogin();
  const location = useLocation();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginValues>({ resolver: zodResolver(loginSchema) });

  // Redirect after success is handled by GuestRoute
  const onSubmit = (values: LoginValues) => login.mutate(values);

  return (
    <AuthCard title="Sign in to your account">
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
        {login.error && <ErrorAlert>{login.error.message}</ErrorAlert>}

        <Field label="Email" htmlFor="email" error={errors.email?.message}>
          <input
            id="email"
            type="email"
            autoComplete="email"
            className={inputClass}
            aria-invalid={!!errors.email}
            {...register('email')}
          />
        </Field>

        <Field label="Password" htmlFor="password" error={errors.password?.message}>
          <input
            id="password"
            type="password"
            autoComplete="current-password"
            className={inputClass}
            aria-invalid={!!errors.password}
            {...register('password')}
          />
        </Field>

        <Button type="submit" className="w-full" isLoading={login.isPending}>
          Sign in
        </Button>

        <Button
          type="button"
          variant="secondary"
          className="w-full"
          disabled={login.isPending}
          onClick={() => login.mutate(DEMO_CREDENTIALS)}
        >
          Try the demo account
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-slate-600">
        No account?{' '}
        <Link to="/register" state={location.state} className="font-medium text-indigo-600 hover:underline">
          Create one
        </Link>
      </p>
    </AuthCard>
  );
}
