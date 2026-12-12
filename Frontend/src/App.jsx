/**
 * Temporary placeholder page to verify the Vite, React, and Tailwind CSS v4 setup.
 */
function App() {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex items-center justify-center px-4 py-12">
      <main className="w-full max-w-lg rounded-xl border border-slate-200 bg-white p-6 sm:p-8 shadow-sm">
        <div className="inline-flex items-center rounded-md bg-indigo-50 px-2.5 py-1 text-xs font-medium text-indigo-700 ring-1 ring-inset ring-indigo-700/10">
          Frontend Ready
        </div>

        <h1 className="mt-4 text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl">
          Event Ticket Booking
        </h1>

        <p className="mt-2 text-sm leading-6 text-slate-600">
          The React, Vite, and Tailwind CSS v4 workspace is configured and ready for feature development.
        </p>

        <div className="mt-6 border-t border-slate-100 pt-4 text-xs text-slate-500 flex flex-wrap items-center justify-between gap-2">
          <span>API Base URL</span>
          <code className="rounded bg-slate-100 px-2 py-0.5 font-mono text-slate-700">
            {import.meta.env.VITE_API_URL || 'Not configured'}
          </code>
        </div>
      </main>
    </div>
  );
}

export default App;
