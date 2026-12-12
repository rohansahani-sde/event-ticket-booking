import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { X } from 'lucide-react';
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
 * Placeholder skeleton list displayed while bookings are loading.
 */
function BookingListSkeleton() {
  return (
    <div aria-label="Loading bookings" className="space-y-4">
      {Array.from({ length: 3 }).map((_, index) => (
        <div
          key={index}
          className="rounded-lg border border-border bg-surface p-5 animate-pulse"
        >
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div className="space-y-2.5">
              <div className="h-3 w-28 rounded bg-neutral-bg" />
              <div className="h-5 w-52 rounded bg-neutral-bg" />
              <div className="h-4 w-40 rounded bg-neutral-bg" />
              <div className="h-4 w-44 rounded bg-neutral-bg" />
            </div>
            <div className="flex items-center justify-between gap-4 sm:flex-col sm:items-end">
              <div className="h-5 w-16 rounded bg-neutral-bg" />
              <div className="h-9 w-28 rounded-lg bg-neutral-bg" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

/**
 * Displays the authenticated user's bookings with status filtering and cancellation.
 */
export function MyBookings() {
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
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="text-left">
          <h1 className="text-2xl font-semibold leading-tight tracking-tight text-ink">
            My bookings
          </h1>
          <p className="mt-1 text-sm text-muted">{subtitleText}</p>
        </div>

        {/* Segmented status filter */}
        <div
          role="group"
          aria-label="Filter bookings by status"
          className="inline-flex w-fit rounded-lg border border-border bg-surface p-1"
        >
          {FILTER_OPTIONS.map((option) => {
            const isSelected = activeFilter === option.id;
            return (
              <button
                key={option.id}
                type="button"
                aria-pressed={isSelected}
                onClick={() => setActiveFilter(option.id)}
                className={`rounded-md px-3 py-1.5 text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent cursor-pointer ${
                  isSelected
                    ? 'bg-neutral-bg font-medium text-ink'
                    : 'text-muted hover:text-ink'
                }`}
              >
                {option.label} ({counts[option.id]})
              </button>
            );
          })}
        </div>
      </div>

      {successMessage && (
        <Alert variant="success">
          <div className="flex w-full items-center justify-between gap-4">
            <span>{successMessage}</span>
            <button
              type="button"
              onClick={() => setSuccessMessage('')}
              aria-label="Dismiss message"
              className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded text-success hover:bg-success-border/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent cursor-pointer"
            >
              <X size={18} strokeWidth={1.75} aria-hidden="true" />
            </button>
          </div>
        </Alert>
      )}

      {loading && <BookingListSkeleton />}

      {!loading && error && (
        <div className="rounded-lg border border-border bg-surface p-6 text-left">
          <Alert variant="error">{error}</Alert>
          <div className="mt-4">
            <Button variant="secondary" onClick={handleRetry}>
              Retry
            </Button>
          </div>
        </div>
      )}

      {!loading && !error && bookings.length === 0 && (
        <div className="rounded-lg border border-border bg-surface p-6 text-left">
          <p className="text-sm text-muted">You have no bookings yet.</p>
          <div className="mt-4">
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
        <div className="rounded-lg border border-border bg-surface p-6 text-left">
          <p className="text-sm text-muted">
            No {activeFilter} bookings.
          </p>
          <div className="mt-4">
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
