import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import Button from './Button';

/**
 * Top navigation bar with subtle active-route underline and responsive mobile menu.
 */
export function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    setMobileMenuOpen(false);
    navigate('/login');
  };

  const closeMenu = () => {
    setMobileMenuOpen(false);
  };

  const navLinkClass = ({ isActive }) =>
    `inline-flex h-16 items-center border-b-2 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
      isActive
        ? 'border-accent text-ink'
        : 'border-transparent text-muted hover:text-ink'
    }`;

  const mobileNavLinkClass = ({ isActive }) =>
    `flex min-h-10 items-center border-l-2 pl-3 pr-2 text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
      isActive
        ? 'border-accent font-medium text-ink'
        : 'border-transparent text-muted hover:text-ink'
    }`;

  return (
    <header className="border-b border-border bg-surface">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        <div className="flex items-center gap-8">
          <Link
            to="/"
            onClick={closeMenu}
            className="inline-flex min-h-10 items-center rounded text-lg font-semibold tracking-tight text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2"
          >
            Eventix
          </Link>

          {user && (
            <nav aria-label="Primary" className="hidden items-center gap-6 md:flex">
              <NavLink to="/" end className={navLinkClass}>
                Events
              </NavLink>
              <NavLink to="/bookings" className={navLinkClass}>
                My Bookings
              </NavLink>
              {user.role === 'admin' && (
                <NavLink to="/admin" className={navLinkClass}>
                  Admin
                </NavLink>
              )}
            </nav>
          )}
        </div>

        {/* Desktop account controls */}
        <div className="hidden items-center gap-4 md:flex">
          {user ? (
            <>
              <span className="max-w-48 truncate text-sm text-muted">{user.name}</span>
              <Button variant="secondary" onClick={handleLogout}>
                Logout
              </Button>
            </>
          ) : (
            <>
              <Link
                to="/login"
                className="inline-flex min-h-10 items-center rounded px-2 text-sm font-medium text-muted transition-colors hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
              >
                Sign in
              </Link>
              <Link
                to="/register"
                className="inline-flex h-10 items-center justify-center rounded-lg bg-accent px-4 text-sm font-medium text-white transition-colors hover:bg-accent-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2"
              >
                Create account
              </Link>
            </>
          )}
        </div>

        {/* Mobile menu toggle button */}
        <button
          type="button"
          onClick={() => setMobileMenuOpen((prev) => !prev)}
          aria-expanded={mobileMenuOpen}
          aria-controls="mobile-navigation"
          aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
          className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-border bg-surface text-ink hover:bg-neutral-bg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent md:hidden cursor-pointer"
        >
          {mobileMenuOpen ? (
            <X size={18} strokeWidth={1.75} aria-hidden="true" />
          ) : (
            <Menu size={18} strokeWidth={1.75} aria-hidden="true" />
          )}
        </button>
      </div>

      {/* Mobile menu panel */}
      {mobileMenuOpen && (
        <div
          id="mobile-navigation"
          className="border-t border-border bg-surface px-4 py-4 md:hidden"
        >
          {user ? (
            <div className="space-y-3">
              <nav aria-label="Mobile" className="space-y-1">
                <NavLink to="/" end onClick={closeMenu} className={mobileNavLinkClass}>
                  Events
                </NavLink>
                <NavLink to="/bookings" onClick={closeMenu} className={mobileNavLinkClass}>
                  My Bookings
                </NavLink>
                {user.role === 'admin' && (
                  <NavLink to="/admin" onClick={closeMenu} className={mobileNavLinkClass}>
                    Admin
                  </NavLink>
                )}
              </nav>

              <div className="flex items-center justify-between gap-3 border-t border-border pt-3">
                <span className="min-w-0 truncate text-sm text-muted">{user.name}</span>
                <Button variant="secondary" onClick={handleLogout}>
                  Logout
                </Button>
              </div>
            </div>
          ) : (
            <div className="flex flex-col gap-2">
              <Link
                to="/login"
                onClick={closeMenu}
                className="inline-flex h-10 items-center justify-center rounded-lg border border-border bg-surface px-4 text-sm font-medium text-ink hover:bg-neutral-bg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
              >
                Sign in
              </Link>
              <Link
                to="/register"
                onClick={closeMenu}
                className="inline-flex h-10 items-center justify-center rounded-lg bg-accent px-4 text-sm font-medium text-white hover:bg-accent-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
              >
                Create account
              </Link>
            </div>
          )}
        </div>
      )}
    </header>
  );
}

export default Navbar;
