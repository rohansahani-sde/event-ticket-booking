import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Ticket } from 'lucide-react';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import api from '../services/api';
import Alert from '../components/common/Alert';
import Button from '../components/common/Button';
import ConfirmDialog from '../components/common/ConfirmDialog';
import BookingCard from '../components/bookings/BookingCard';

const FILTER_OPTIONS = [
  { id: 'all', label: 'All' },
  { id: 'confirmed', label: 'Confirmed' },
  { id: 'cancelled', label: 'Cancelled' },
];

/**
 * Placeholder skeleton list matching the ticket-styled BookingCard layout.
 */
function BookingListSkeleton() {
  return (
    <div aria-label="Loading bookings" className="space-y-4">
      {Array.from({ length: 3 }).map((_, index) => (
        <div
          key={index}
          className="rounded-lg border border-border bg-surface p-5 shadow-sm animate-pulse"
        >
          <div className="flex items-start gap-4">
            <div className="h-14 w-14 shrink-0 rounded-lg bg-skeleton" />
            <div className="min-w-0 flex-1 space-y-2">
              <div className="h-5 w-52 max-w-full rounded bg-skeleton" />
              <div className="h-3.5 w-40 rounded bg-skeleton" />
              <div className="h-3.5 w-24 rounded bg-skeleton" />
            </div>
          </div>
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-dashed border-border pt-4">
            <div className="flex items-center gap-4">
              <div className="h-3.5 w-24 rounded bg-skeleton" />
              <div className="h-3.5 w-16 rounded bg-skeleton" />
              <div className="h-4 w-14 rounded bg-skeleton" />
              <div className="h-5 w-20 rounded-full bg-skeleton" />
            </div>
            <div className="h-10 w-28 rounded-lg bg-skeleton" />
          </div>
        </div>
      ))}
    </div>
  );
}

/**
 * Displays the authenticated user's bookings with a dark header band, status filters, and cancellation.
 */
export function MyBookings() {
  useDocumentTitle('My bookings');
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [reloadKey, setReloadKey] = useState(0);
  const [activeFilter, setActiveFilter] = useState('all');

  const [bookingToCancel, setBookingToCancel] = useState(null);
  const [cancelling, setCancelling] = useState(false);
  const [cancelError, setCancelError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  useEffect(() => {
    let active = true;

    async function loadBookings() {
      try {
        const response = await api.get('/bookings/me');
        if (active) {
          setBookings(Array.isArray(response.data) ? response.data : []);
          setError('');
        }
      } catch (err) {
        if (active) {
          const message =
            err?.response?.data?.message || err?.message || 'Unable to load bookings.';
          setError(message);
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadBookings();

    return () => {
      active = false;
    };
  }, [reloadKey]);

  const handleRetry = () => {
    setLoading(true);
    setError('');
    setReloadKey((prev) => prev + 1);
  };

  const counts = useMemo(() => {
    let confirmed = 0;
    let cancelled = 0;

    bookings.forEach((booking) => {
      if (booking.status === 'confirmed') {
        confirmed += 1;
      } else if (booking.status === 'cancelled') {
        cancelled += 1;
      }
    });

    return {
      all: bookings.length,
      confirmed,
      cancelled,
    };
  }, [bookings]);

  const filteredBookings = useMemo(() => {
    if (activeFilter === 'all') {
      return bookings;
    }
    return bookings.filter((booking) => booking.status === activeFilter);
  }, [bookings, activeFilter]);

  const handleOpenCancelDialog = (booking) => {
    setCancelError('');
    setBookingToCancel(booking);
  };

  const handleCloseCancelDialog = () => {
    if (cancelling) {
      return;
    }
    setCancelError('');
    setBookingToCancel(null);
  };

  const handleConfirmCancel = async () => {
    if (!bookingToCancel) {
      return;
    }

    setCancelling(true);
    setCancelError('');

    try {
      await api.post(`/bookings/${bookingToCancel._id}/cancel`);
      setBookings((prev) =>
        prev.map((item) =>
          item._id === bookingToCancel._id
            ? { ...item, status: 'cancelled' }
            : item
        )
      );

      const eventName = bookingToCancel.event?.name || 'the event';
      setSuccessMessage(`Cancelled booking for ${eventName}.`);
      setBookingToCancel(null);
    } catch (err) {
      const message =
        err?.response?.data?.message || err?.message || 'Unable to cancel booking.';
      setCancelError(message);
    } finally {
      setCancelling(false);
    }
  };

  const subtitleText = loading
    ? 'Loading bookings...'
    : `${bookings.length} ${bookings.length === 1 ? 'booking' : 'bookings'}`;

  const confirmMessage = bookingToCancel
    ? `Cancel your ${bookingToCancel.tickets} ${
        Number(bookingToCancel.tickets) === 1 ? 'ticket' : 'tickets'
      } for ${bookingToCancel.event?.name || 'this event'}? The tickets will be released.`
    : '';

  return (
    <div>
      {/* Shorter dark header band */}
      <section className="border-b border-ink-800 bg-gradient-to-b from-ink-900 to-ink-800 text-white">
        <div className="mx-auto max-w-6xl px-4 py-7 text-left sm:px-6">
          <h1 className="text-2xl font-semibold leading-tight tracking-tight text-white">
            My bookings
          </h1>
          <p className="mt-1 text-sm text-on-dark-muted">{subtitleText}</p>
        </div>
      </section>

      <div className="mx-auto max-w-6xl space-y-6 px-4 py-8 sm:px-6">
        {/* Segmented status filter */}
        <div
          role="group"
          aria-label="Filter bookings by status"
          className="inline-flex w-full flex-wrap rounded-lg border border-border bg-surface p-1 shadow-sm sm:w-fit"
        >
          {FILTER_OPTIONS.map((option) => {
            const isSelected = activeFilter === option.id;
            return (
              <button
                key={option.id}
                type="button"
                aria-pressed={isSelected}
                onClick={() => setActiveFilter(option.id)}
                className={`min-h-10 flex-1 rounded-md px-3 text-xs transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent sm:flex-initial sm:text-sm cursor-pointer ${
                  isSelected
                    ? 'bg-ink-900 font-medium text-white'
                    : 'text-muted hover:text-ink'
                }`}
              >
                {option.label} ({counts[option.id]})
              </button>
            );
          })}
        </div>

        {successMessage && (
          <Alert variant="success" onDismiss={() => setSuccessMessage('')}>
            {successMessage}
          </Alert>
        )}

        {loading && <BookingListSkeleton />}

        {!loading && error && (
          <div className="rounded-lg border border-border bg-surface p-6 text-left shadow-sm">
            <Alert variant="error">{error}</Alert>
            <div className="mt-4">
              <Button variant="secondary" onClick={handleRetry}>
                Retry
              </Button>
            </div>
          </div>
        )}

        {!loading && !error && bookings.length === 0 && (
          <div className="flex flex-col items-center justify-center rounded-lg border border-border bg-surface px-6 py-12 text-center shadow-sm">
            <Ticket size={18} strokeWidth={1.75} className="text-icon-muted" aria-hidden="true" />
            <p className="mt-3 text-sm text-muted">You have no bookings yet.</p>
            <div className="mt-5">
              <Link
                to="/"
                className="inline-flex h-10 items-center justify-center rounded-lg bg-accent px-4 text-sm font-medium text-white transition-colors hover:bg-accent-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2"
              >
                Browse events
              </Link>
            </div>
          </div>
        )}

        {!loading && !error && bookings.length > 0 && filteredBookings.length === 0 && (
          <div className="flex flex-col items-center justify-center rounded-lg border border-border bg-surface px-6 py-12 text-center shadow-sm">
            <Ticket size={18} strokeWidth={1.75} className="text-icon-muted" aria-hidden="true" />
            <p className="mt-3 text-sm text-muted">No {activeFilter} bookings.</p>
            <div className="mt-5">
              <Button variant="secondary" onClick={() => setActiveFilter('all')}>
                Show all bookings
              </Button>
            </div>
          </div>
        )}

        {!loading && !error && filteredBookings.length > 0 && (
          <div className="space-y-4">
            {filteredBookings.map((booking) => (
              <BookingCard
                key={booking._id}
                booking={booking}
                onRequestCancel={handleOpenCancelDialog}
              />
            ))}
          </div>
        )}
      </div>

      <ConfirmDialog
        open={Boolean(bookingToCancel)}
        title="Cancel booking"
        message={confirmMessage}
        confirmLabel="Cancel booking"
        cancelLabel="Keep booking"
        loadingLabel="Cancelling..."
        confirmVariant="danger"
        loading={cancelling}
        error={cancelError}
        onConfirm={handleConfirmCancel}
        onCancel={handleCloseCancelDialog}
      />
    </div>
  );
}

export default MyBookings;
