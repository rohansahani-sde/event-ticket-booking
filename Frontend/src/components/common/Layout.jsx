import { Link, Outlet } from 'react-router-dom';
import logoMark from '../../assets/logo.svg';
import { useAuth } from '../../hooks/useAuth';
import { EVENT_CATEGORIES, capitalizeLabel } from '../../utils/formatters';
import Navbar from './Navbar';

/**
 * Shared page shell containing the sticky dark navbar, full-width main slot, and three-column dark footer.
 */
export function Layout({ children }) {
  const { user } = useAuth();

  return (
    <div className="flex min-h-screen flex-col bg-bg text-ink">
      <Navbar />

      <main className="w-full flex-1 bg-bg">{children ?? <Outlet />}</main>

      <footer className="border-t border-ink-800 bg-ink-950 text-on-dark-muted">
        <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
          <div className="grid grid-cols-1 gap-8 md:grid-cols-12">
            {/* Brand column */}
            <div className="text-left md:col-span-5">
              <Link
                to="/"
                className="inline-flex items-center gap-2.5 rounded text-lg font-semibold tracking-tight text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-500"
              >
                <img src={logoMark} alt="" className="h-7 w-7 shrink-0" />
                <span>Eventix</span>
              </Link>
              <p className="mt-3 max-w-sm text-sm leading-6 text-on-dark-muted">
                Book tickets for concerts, conferences, sports and theatre.
              </p>
            </div>

            {/* Explore links */}
            <div className="text-left md:col-span-3">
              <h2 className="text-sm font-semibold text-white">Explore</h2>
              <ul className="mt-3 space-y-2 text-sm">
                <li>
                  <Link
                    to="/"
                    className="rounded transition-colors hover:text-accent-light focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-500"
                  >
                    Events
                  </Link>
                </li>
                <li>
                  <Link
                    to="/bookings"
                    className="rounded transition-colors hover:text-accent-light focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-500"
                  >
                    My bookings
                  </Link>
                </li>
                {user?.role === 'admin' && (
                  <li>
                    <Link
                      to="/admin"
                      className="rounded transition-colors hover:text-accent-light focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-500"
                    >
                      Admin
                    </Link>
                  </li>
                )}
              </ul>
            </div>

            {/* Category links */}
            <div className="text-left md:col-span-4">
              <h2 className="text-sm font-semibold text-white">Categories</h2>
              <ul className="mt-3 space-y-2 text-sm">
                {EVENT_CATEGORIES.map((category) => (
                  <li key={category}>
                    <Link
                      to={`/?category=${category}`}
                      className="rounded transition-colors hover:text-accent-light focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-500"
                    >
                      {capitalizeLabel(category)}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="mt-10 border-t border-ink-800 pt-6 text-left text-xs text-on-dark-muted">
            2026 Eventix. Demo project.
          </div>
        </div>
      </footer>
    </div>
  );
}

export default Layout;
