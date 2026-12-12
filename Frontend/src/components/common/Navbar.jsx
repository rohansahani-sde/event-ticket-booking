import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { LogOut, Menu, X } from 'lucide-react';
import logoMark from '../../assets/logo.svg';
import { useAuth } from '../../hooks/useAuth';
import Button from './Button';

/**
 * Sticky dark navy navigation bar with gold active-link underline and responsive mobile menu.
 */
export function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const showAdminLabel =
    user?.role === 'admin' &&
    user?.name?.trim().toLowerCase() !== 'admin';

  const userInitial = user?.name?.trim()?.charAt(0)?.toUpperCase() || 'U';

  const handleLogout = () => {
    logout();
    setMobileMenuOpen(false);
    navigate('/login');
  };

  const closeMenu = () => {
    setMobileMenuOpen(false);
  };

  const navLinkClass = ({ isActive }) =>
    `inline-flex h-16 items-center border-b-2 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-500 ${
      isActive
        ? 'border-gold-500 text-white'
        : 'border-transparent text-on-dark-muted hover:text-white'
    }`;

  const mobileNavLinkClass = ({ isActive }) =>
    `flex min-h-10 items-center border-l-2 pl-3 pr-2 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-500 ${
      isActive
        ? 'border-gold-500 text-white'
        : 'border-transparent text-on-dark-muted hover:text-white'
    }`;

  return (
    <header className="sticky top-0 z-40 border-b border-ink-800 bg-ink-950 text-white">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        <div className="flex items-center gap-8">
          <Link
            to="/"
            onClick={closeMenu}
            className="inline-flex min-h-10 items-center gap-2.5 rounded text-lg font-semibold tracking-tight text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-500"
          >
            <img src={logoMark} alt="" className="h-7 w-7 shrink-0" />
            <span>Eventix</span>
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
              <div className="flex items-center gap-2.5">
                <span
                  aria-hidden="true"
                  className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-ink-700 text-xs font-semibold text-white"
                >
                  {userInitial}
                </span>
                <span className="max-w-44 truncate text-sm text-on-dark-muted">
                  {user.name}
                </span>
                {showAdminLabel && (
                  <span className="text-xs text-on-dark-muted">Admin</span>
                )}
              </div>

              <Button
                variant="dark-outline"
                onClick={handleLogout}
                className="gap-1.5"
              >
                <LogOut size={16} strokeWidth={1.75} aria-hidden="true" />
                <span>Logout</span>
              </Button>
            </>
          ) : (
            <>
              <Link
                to="/login"
                className="inline-flex min-h-10 items-center rounded px-2 text-sm font-medium text-on-dark-muted transition-colors hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-500"
              >
                Sign in
              </Link>
              <Link
                to="/register"
                className="inline-flex h-10 items-center justify-center rounded-lg bg-accent px-4 text-sm font-medium text-white transition-colors hover:bg-accent-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-500"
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
          className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-ink-700 bg-transparent text-white transition-colors hover:bg-ink-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-500 md:hidden cursor-pointer"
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
          className="border-t border-ink-800 bg-ink-950 px-4 py-4 md:hidden"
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

              <div className="flex items-center justify-between gap-3 border-t border-ink-800 pt-3">
                <div className="flex min-w-0 items-center gap-2.5">
                  <span
                    aria-hidden="true"
                    className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-ink-700 text-xs font-semibold text-white"
                  >
                    {userInitial}
                  </span>
                  <span className="min-w-0 truncate text-sm text-on-dark-muted">
                    {user.name}
                  </span>
                  {showAdminLabel && (
                    <span className="shrink-0 text-xs text-on-dark-muted">
                      Admin
                    </span>
                  )}
                </div>

                <Button
                  variant="dark-outline"
                  onClick={handleLogout}
                  className="shrink-0 gap-1.5"
                >
                  <LogOut size={16} strokeWidth={1.75} aria-hidden="true" />
                  <span>Logout</span>
                </Button>
              </div>
            </div>
          ) : (
            <div className="flex flex-col gap-2">
              <Link
                to="/login"
                onClick={closeMenu}
                className="inline-flex h-10 items-center justify-center rounded-lg border border-ink-700 bg-transparent px-4 text-sm font-medium text-white transition-colors hover:bg-ink-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-500"
              >
                Sign in
              </Link>
              <Link
                to="/register"
                onClick={closeMenu}
                className="inline-flex h-10 items-center justify-center rounded-lg bg-accent px-4 text-sm font-medium text-white transition-colors hover:bg-accent-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-500"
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
