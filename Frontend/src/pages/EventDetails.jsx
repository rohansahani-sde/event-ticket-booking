import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, X } from 'lucide-react';
import api from '../services/api';
import {
  capitalizeLabel,
  formatDate,
  formatDateTime,
  formatPrice,
  formatTime,
  getEventStatus,
  getSeatSummary,
} from '../utils/formatters';
import Alert from '../components/common/Alert';
import Button from '../components/common/Button';
import BookingDialog from '../components/events/BookingDialog';

/**
 * Loading skeleton matching the two-column event details layout.
 */
function EventDetailsSkeleton() {
  return (
    <div
      aria-label="Loading event details"
      className="grid grid-cols-1 gap-6 lg:grid-cols-3 animate-pulse"
    >
      <div className="rounded-lg border border-border bg-surface p-6 lg:col-span-2">
        <div className="h-3 w-20 rounded bg-neutral-bg" />
        <div className="mt-3 h-7 w-2/3 rounded bg-neutral-bg" />
        <div className="mt-2 h-3 w-28 rounded bg-neutral-bg" />
        <div className="mt-4 h-4 w-1/2 rounded bg-neutral-bg" />
        <div className="mt-2 h-4 w-1/3 rounded bg-neutral-bg" />
        <div className="mt-8 space-y-3 border-t border-border pt-6">
          {Array.from({ length: 6 }).map((_, index) => (
            <div key={index} className="flex justify-between gap-4">
              <div className="h-4 w-28 rounded bg-neutral-bg" />
              <div className="h-4 w-36 rounded bg-neutral-bg" />
            </div>
          ))}
        </div>
      </div>

      <div className="h-fit rounded-lg border border-border bg-surface p-6">
        <div className="h-7 w-24 rounded bg-neutral-bg" />
        <div className="mt-2 h-4 w-28 rounded bg-neutral-bg" />
        <div className="mt-6 h-10 w-full rounded-lg bg-neutral-bg" />
      </div>
    </div>
  );
}

/**
 * Inner event details view keyed by route id so navigation resets loading state cleanly.
 */
function EventDetailsContent({ id }) {
  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [error, setError] = useState('');
  const [reloadKey, setReloadKey] = useState(0);

  const [bookingDialogOpen, setBookingDialogOpen] = useState(false);
  const [bookingSuccess, setBookingSuccess] = useState('');

  useEffect(() => {
    let active = true;

    async function loadEvent() {
      try {
        const response = await api.get(`/events/${id}`);
        if (active) {
          setEvent(response.data);
          setNotFound(false);
          setError('');
        }
      } catch (err) {
        if (active) {
          const statusCode = err?.response?.status;
          if (statusCode === 404 || statusCode === 400) {
            setNotFound(true);
            setEvent(null);
            setError('');
          } else {
            const message =
              err?.response?.data?.message ||
              err?.message ||
              'Unable to load event details.';
            setNotFound(false);
            setError(message);
          }
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadEvent();

    return () => {
      active = false;
    };
  }, [id, reloadKey]);

  const triggerReload = () => {
    setLoading(true);
    setNotFound(false);
    setError('');
    setReloadKey((prev) => prev + 1);
  };

  const handleBookingSuccess = (bookedEvent, ticketCount) => {
    setBookingDialogOpen(false);
    const unit = ticketCount === 1 ? 'ticket' : 'tickets';
    setBookingSuccess(`Booked ${ticketCount} ${unit} for ${bookedEvent.name}.`);
    triggerReload();
  };

  const status = getEventStatus(event);
  const isBookable = status === 'available';
  const seatSummary = getSeatSummary(event, status);

  const unavailableReason =
    status === 'started'
      ? 'This event has already started, so ticket booking is closed.'
      : status === 'sold-out'
        ? 'All tickets for this event have been sold.'
        : '';

  return (
    <div className="space-y-6">
      <div className="text-left">
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-muted transition-colors hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 rounded"
        >
          <ArrowLeft size={18} strokeWidth={1.75} aria-hidden="true" />
          <span>Back to events</span>
        </Link>
      </div>

      {bookingSuccess && (
        <Alert variant="success">
          <div className="flex w-full items-start justify-between gap-4">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
              <span>{bookingSuccess}</span>
              <Link
                to="/bookings"
                className="font-medium underline underline-offset-4 hover:opacity-80"
              >
                View my bookings
              </Link>
            </div>
            <button
              type="button"
              onClick={() => setBookingSuccess('')}
              aria-label="Dismiss message"
              className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded text-success hover:bg-success-border/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent cursor-pointer"
            >
              <X size={18} strokeWidth={1.75} aria-hidden="true" />
            </button>
          </div>
        </Alert>
      )}

      {loading && <EventDetailsSkeleton />}

      {!loading && notFound && (
        <div className="rounded-lg border border-border bg-surface p-6 text-left">
          <h1 className="text-2xl font-semibold leading-tight tracking-tight text-ink">
            Event not found
          </h1>
          <p className="mt-2 text-sm text-muted">
            The event you requested does not exist or may have been removed.
          </p>
          <div className="mt-4">
            <Link
              to="/"
              className="inline-flex h-10 items-center justify-center rounded-lg border border-border bg-surface px-4 text-sm font-medium text-ink transition-colors hover:bg-neutral-bg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2"
            >
              Back to events
            </Link>
          </div>
        </div>
      )}

      {!loading && !notFound && error && (
        <div className="rounded-lg border border-border bg-surface p-6 text-left">
          <Alert variant="error">{error}</Alert>
          <div className="mt-4">
            <Button variant="secondary" onClick={triggerReload}>
              Retry
            </Button>
          </div>
        </div>
      )}

      {!loading && !notFound && !error && event && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          {/* Left column: primary event information */}
          <section className="rounded-lg border border-border bg-surface p-6 text-left lg:col-span-2">
            <p className="text-xs font-medium text-muted">
              {capitalizeLabel(event.category)}
            </p>

            <h1 className="mt-1.5 text-2xl font-semibold leading-tight tracking-tight text-ink">
              {event.name}
            </h1>

            <p className="mt-1.5 text-xs text-muted">
              Event code: {event.eventCode}
            </p>

            <div className="mt-4 space-y-1 text-sm text-muted">
              <p>{event.venue}</p>
              <p>{formatDateTime(event.date)}</p>
            </div>

            <div className="mt-8 border-t border-border pt-6">
              <h2 className="text-lg font-medium leading-snug text-ink">
                Event details
              </h2>

              <dl className="mt-4 divide-y divide-border text-sm">
                <div className="flex flex-col gap-1 py-3 sm:flex-row sm:justify-between sm:gap-4">
                  <dt className="text-muted">Venue</dt>
                  <dd className="font-medium text-ink">{event.venue}</dd>
                </div>
                <div className="flex flex-col gap-1 py-3 sm:flex-row sm:justify-between sm:gap-4">
                  <dt className="text-muted">Date</dt>
                  <dd className="font-medium text-ink">{formatDate(event.date)}</dd>
                </div>
                <div className="flex flex-col gap-1 py-3 sm:flex-row sm:justify-between sm:gap-4">
                  <dt className="text-muted">Time</dt>
                  <dd className="font-medium text-ink">{formatTime(event.date)}</dd>
                </div>
                <div className="flex flex-col gap-1 py-3 sm:flex-row sm:justify-between sm:gap-4">
                  <dt className="text-muted">Category</dt>
                  <dd className="font-medium text-ink">
                    {capitalizeLabel(event.category)}
                  </dd>
                </div>
                <div className="flex flex-col gap-1 py-3 sm:flex-row sm:justify-between sm:gap-4">
                  <dt className="text-muted">Price per ticket</dt>
                  <dd className="font-medium text-ink">{formatPrice(event.price)}</dd>
                </div>
                <div className="flex flex-col gap-1 py-3 sm:flex-row sm:justify-between sm:gap-4">
                  <dt className="text-muted">Seats available</dt>
                  <dd className="font-medium text-ink">{event.seatsAvailable}</dd>
                </div>
              </dl>
            </div>
          </section>

          {/* Right column: ticket booking summary panel */}
          <aside className="h-fit rounded-lg border border-border bg-surface p-6 text-left">
            <p className="text-2xl font-semibold leading-tight text-ink">
              {formatPrice(event.price)}
            </p>
            <p className="mt-0.5 text-xs text-muted">per ticket</p>

            <p className={`mt-4 text-sm ${seatSummary.toneClass}`}>
              {seatSummary.label}
            </p>

            <div className="mt-6">
              <Button
                variant="primary"
                disabled={!isBookable}
                onClick={() => setBookingDialogOpen(true)}
                className="w-full"
              >
                Book tickets
              </Button>

              {unavailableReason && (
                <p className="mt-3 text-xs leading-5 text-muted">
                  {unavailableReason}
                </p>
              )}
            </div>
          </aside>
        </div>
      )}

      <BookingDialog
        event={bookingDialogOpen ? event : null}
        onClose={() => setBookingDialogOpen(false)}
        onSuccess={handleBookingSuccess}
      />
    </div>
  );
}

/**
 * Displays full details for a single event alongside a ticket booking panel.
 */
export function EventDetails() {
  const { id } = useParams();
  return <EventDetailsContent key={id} id={id} />;
}

export default EventDetails;
