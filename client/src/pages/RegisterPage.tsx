import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Link } from 'react-router';
import { useRegister } from '../features/auth/useAuth';
import { registerSchema, type RegisterValues } from '../features/auth/schemas';
import { ApiError } from '../api/http';
import { AuthCard } from '../components/AuthCard';
import { Field, inputClass } from '../components/ui/Field';
import { Button } from '../components/ui/Button';
import { ErrorAlert } from '../components/ui/Alert';

export function RegisterPage() {
  const registerUser = useRegister();
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<RegisterValues>({ resolver: zodResolver(registerSchema) });

  const onSubmit = ({ name, email, password }: RegisterValues) =>
    registerUser.mutate(
      { name, email, password },
      {
        onError: (error) => {
          // Show "email already exists" next to the email field
          if (error instanceof ApiError && error.status === 409) {
            setError('email', { message: error.message });
          }
        },
      },
    );

  const generalError =
    registerUser.error && !(registerUser.error instanceof ApiError && registerUser.error.status === 409)
      ? registerUser.error.message
      : null;

  return (
    <AuthCard title="Create your account">
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
        {generalError && <ErrorAlert>{generalError}</ErrorAlert>}

        <Field label="Full name" htmlFor="name" error={errors.name?.message}>
          <input id="name" autoComplete="name" className={inputClass} aria-invalid={!!errors.name} {...register('name')} />
        </Field>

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
            autoComplete="new-password"
            className={inputClass}
            aria-invalid={!!errors.password}
            {...register('password')}
          />
        </Field>

        <Field label="Confirm password" htmlFor="confirmPassword" error={errors.confirmPassword?.message}>
          <input
            id="confirmPassword"
            type="password"
            autoComplete="new-password"
            className={inputClass}
            aria-invalid={!!errors.confirmPassword}
            {...register('confirmPassword')}
          />
        </Field>

        <Button type="submit" className="w-full" isLoading={registerUser.isPending}>
          Create account
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-slate-600">
        Already have an account?{' '}
        <Link to="/login" className="font-medium text-indigo-600 hover:underline">
          Sign in
        </Link>
      </p>
    </AuthCard>
  );
}
