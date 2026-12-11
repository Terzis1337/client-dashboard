import { NavLink, Outlet } from 'react-router';
import { useAuth, useLogout } from '../features/auth/useAuth';
import { Button } from './ui/Button';
import { ThemeToggle } from './ThemeToggle';

const navLinkClass = ({ isActive }: { isActive: boolean }) =>
  `rounded-md px-3 py-2 text-sm font-medium transition ${
    isActive ? 'bg-accent-soft text-accent-strong' : 'text-fg-muted hover:bg-surface-muted hover:text-fg'
  }`;

export function Layout() {
  const { user } = useAuth();
  const logout = useLogout();

  return (
    <div className="min-h-screen">
      <header className="border-b border-line bg-surface">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3">
          <div className="flex items-center gap-6">
            <span className="text-lg font-semibold text-accent">ClientDesk</span>
            <nav className="flex gap-1">
              <NavLink to="/" end className={navLinkClass}>
                Dashboard
              </NavLink>
              <NavLink to="/clients" className={navLinkClass}>
                Clients
              </NavLink>
            </nav>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden text-right sm:block">
              <p className="text-sm font-medium">{user?.name}</p>
              <p className="text-xs text-fg-subtle">{user?.role === 'ADMIN' ? 'Administrator' : 'User'}</p>
            </div>
            <ThemeToggle />
            <Button variant="secondary" onClick={() => logout.mutate()} isLoading={logout.isPending}>
              Log out
            </Button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-8">
        <Outlet />
      </main>
    </div>
  );
}
