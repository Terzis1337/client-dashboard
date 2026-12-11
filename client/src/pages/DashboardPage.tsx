import { Link } from 'react-router';
import { useAuth } from '../features/auth/useAuth';

/** Placeholder: statistics and charts are the next step (needs a /api/stats endpoint). */
export function DashboardPage() {
  const { user } = useAuth();

  return (
    <div>
      <h1 className="text-2xl font-semibold">Welcome back, {user?.name.split(' ')[0]}</h1>
      <p className="mt-1 text-slate-600">Statistics and charts are coming in the next step.</p>

      <Link
        to="/clients"
        className="mt-6 inline-flex rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
      >
        Go to clients
      </Link>
    </div>
  );
}
