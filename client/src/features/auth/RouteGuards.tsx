import { Navigate, Outlet, useLocation } from 'react-router';
import { useAuth } from './useAuth';
import { FullPageSpinner } from '../../components/ui/Spinner';

/** Only for logged-in users. Remembers where the user was going. */
export function ProtectedRoute() {
  const { user, isLoading } = useAuth();
  const location = useLocation();

  if (isLoading) return <FullPageSpinner />;
  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  return <Outlet />;
}

/**
 * Only for logged-out users (login / register). Once login succeeds the
 * user query updates and this sends them back to the page they wanted.
 */
export function GuestRoute() {
  const { user, isLoading } = useAuth();
  const location = useLocation();
  const from = (location.state as { from?: string } | null)?.from ?? '/';

  if (isLoading) return <FullPageSpinner />;
  if (user) return <Navigate to={from} replace />;
  return <Outlet />;
}
