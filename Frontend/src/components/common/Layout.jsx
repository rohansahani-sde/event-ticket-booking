import { Outlet } from 'react-router-dom';
import Navbar from './Navbar';

/**
 * Shared page shell containing the top navigation bar and main content container.
 */
export function Layout({ children }) {
  return (
    <div className="min-h-screen bg-bg text-ink">
      <Navbar />
      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        {children ?? <Outlet />}
      </main>
    </div>
  );
}

export default Layout;
