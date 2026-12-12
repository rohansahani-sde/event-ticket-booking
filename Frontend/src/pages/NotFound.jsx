import { Link } from 'react-router-dom';
import { useDocumentTitle } from '../hooks/useDocumentTitle';

/**
 * Fallback page rendered when a user navigates to an unknown route.
 */
export function NotFound() {
  useDocumentTitle('Page not found');

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <div className="max-w-lg rounded-lg border border-border bg-surface p-6 text-left shadow-sm">
        <h1 className="text-2xl font-semibold leading-tight tracking-tight text-ink">
          Page not found
        </h1>
        <p className="mt-2 text-sm text-muted">
          The page you requested does not exist.
        </p>
        <div className="mt-4">
          <Link
            to="/"
            className="inline-flex h-10 items-center justify-center rounded-lg border border-border bg-surface px-4 text-sm font-medium text-ink transition-colors hover:bg-table-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2"
          >
            Back to events
          </Link>
        </div>
      </div>
    </div>
  );
}

export default NotFound;
