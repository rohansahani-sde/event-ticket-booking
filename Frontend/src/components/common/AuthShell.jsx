import { Link } from 'react-router-dom';
import { Check } from 'lucide-react';
import logoMark from '../../assets/logo.svg';

const AUTH_HIGHLIGHTS = [
  'Search events by category, date and price',
  'Book up to the seats available',
  'Manage your bookings in one place',
];

/**
 * Two-column authentication shell with a deep navy info panel on desktop and clean form slot on the right.
 */
export function AuthShell({ children }) {
  return (
    <div className="grid min-h-screen grid-cols-1 bg-bg lg:grid-cols-2">
      {/* Left informational panel (desktop only) */}
      <aside className="hidden flex-col justify-center bg-ink-900 px-12 py-12 text-left text-white lg:flex">
        <div className="mx-auto w-full max-w-md">
          <Link
            to="/"
            className="inline-flex items-center gap-3 rounded text-xl font-semibold tracking-tight text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-500"
          >
            <img src={logoMark} alt="" className="h-8 w-8 shrink-0" />
            <span>Eventix</span>
          </Link>

          <p className="mt-5 text-base leading-6 text-on-dark-muted">
            Book tickets for concerts, conferences, sports and theatre.
          </p>

          <ul className="mt-8 space-y-3.5 text-sm text-white">
            {AUTH_HIGHLIGHTS.map((item) => (
              <li key={item} className="flex items-start gap-3">
                <Check
                  size={18}
                  strokeWidth={1.75}
                  className="mt-0.5 shrink-0 text-gold-500"
                  aria-hidden="true"
                />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
      </aside>

      {/* Right form container */}
      <main className="flex items-center justify-center px-4 py-12 sm:px-8">
        <div className="w-full max-w-md">
          {/* Mobile brand mark above form card */}
          <div className="mb-6 flex items-center lg:hidden">
            <Link
              to="/"
              className="inline-flex items-center gap-2.5 rounded text-lg font-semibold tracking-tight text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            >
              <img src={logoMark} alt="" className="h-7 w-7 shrink-0" />
              <span>Eventix</span>
            </Link>
          </div>

          <div className="rounded-lg border border-border bg-surface p-6 text-left shadow-sm sm:p-8">
            {children}
          </div>
        </div>
      </main>
    </div>
  );
}

export default AuthShell;
