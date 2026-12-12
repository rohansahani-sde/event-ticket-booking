import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Clock, MapPin } from 'lucide-react';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import api from '../services/api';
import {
  capitalizeLabel,
  formatDateTime,
  formatPrice,
  getCategoryStyle,
  getEventStatus,
  getSeatSummary,
} from '../utils/formatters';
import Alert from '../components/common/Alert';
import Button from '../components/common/Button';
import DateBlock from '../components/common/DateBlock';
import BookingDialog from '../components/events/BookingDialog';

/**
 * Loading skeleton matching the EventDetails dark header band and overlapping booking panel.
 */
function EventDetailsSkeleton() {
  return (
    <div>
      <section className="border-b border-ink-800 bg-gradient-to-b from-ink-900 to-ink-800 text-white">
        <div className="mx-auto max-w-6xl space-y-5 px-4 py-8 sm:px-6 animate-pulse">
          <div className="h-5 w-28 rounded bg-ink-700" />
          <div className="flex items-start gap-4">
            <div className="h-14 w-14 shrink-0 rounded-lg bg-ink-700" />
            <div className="min-w-0 flex-1 space-y-2.5">
              <div className="h-5 w-20 rounded-full bg-ink-700" />
              <div className="h-7 w-2/3 rounded bg-ink-700" />
              <div className="h-4 w-1/2 rounded bg-ink-700" />
              <div className="h-4 w-1/3 rounded bg-ink-700" />
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        <div
          aria-label="Loading event details"
          className="grid grid-cols-1 gap-6 lg:grid-cols-3 animate-pulse"
        >
          <div className="rounded-lg border border-border bg-surface p-6 shadow-sm lg:col-span-2">
            <div className="h-5 w-32 rounded bg-skeleton" />
            <div className="mt-6 space-y-3 border-t border-border pt-4">
              {Array.from({ length: 4 }).map((_, index) => (
                <div key={index} className="flex justify-between gap-4 py-1">
                  <div className="h-4 w-28 rounded bg-skeleton" />
                  <div className="h-4 w-32 rounded bg-skeleton" />
                </div>
              ))}
            </div>
          </div>

          <div className="hidden h-fit rounded-lg border border-border bg-surface p-6 shadow-sm lg:block">
            <div className="h-7 w-24 rounded bg-skeleton" />
            <div className="mt-3 h-5 w-28 rounded-full bg-skeleton" />
            <div className="mt-6 h-10 w-full rounded-lg bg-skeleton" />
          </div>
        </div>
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

  useDocumentTitle(
    event ? event.name : notFound ? 'Event not found' : 'Event details'
  );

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

  const handleBookingComplete = () => {
    setBookingDialogOpen(false);
    triggerReload();
  };

  if (loading) {
    return <EventDetailsSkeleton />;
  }

  const status = getEventStatus(event);
  const isBookable = status === 'available';
  const seatSummary = getSeatSummary(event, status);
  const isFree = Number(event?.price) === 0;

  const unavailableReason =
    status === 'started'
      ? 'This event has already started, so ticket booking is closed.'
      : status === 'sold-out'
        ? 'All tickets for this event have been sold.'
        : '';

  if (notFound) {
    return (
      <div>
        <section className="border-b border-ink-800 bg-gradient-to-b from-ink-900 to-ink-800 text-white">
          <div className="mx-auto max-w-6xl space-y-4 px-4 py-8 sm:px-6">
            <Link
              to="/"
              className="inline-flex min-h-10 items-center gap-1.5 rounded px-1 text-sm font-medium text-on-dark-muted transition-colors hover:text-accent-light focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-500"
            >
              <ArrowLeft size={16} strokeWidth={1.75} aria-hidden="true" />
              <span>Back to events</span>
            </Link>
            <h1 className="text-2xl font-semibold leading-tight tracking-tight text-white">
              Event not found
            </h1>
          </div>
        </section>

        <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
          <div className="rounded-lg border border-border bg-surface p-6 text-left shadow-sm">
            <p className="text-sm text-muted">
              The event you requested does not exist or may have been removed.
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
      </div>
    );
  }

  if (error || !event) {
    return (
      <div>
        <section className="border-b border-ink-800 bg-gradient-to-b from-ink-900 to-ink-800 text-white">
          <div className="mx-auto max-w-6xl space-y-4 px-4 py-8 sm:px-6">
            <Link
              to="/"
              className="inline-flex min-h-10 items-center gap-1.5 rounded px-1 text-sm font-medium text-on-dark-muted transition-colors hover:text-accent-light focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-500"
            >
              <ArrowLeft size={16} strokeWidth={1.75} aria-hidden="true" />
              <span>Back to events</span>
            </Link>
            <h1 className="text-2xl font-semibold leading-tight tracking-tight text-white">
              Event details
            </h1>
          </div>
        </section>

        <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
          <div className="rounded-lg border border-border bg-surface p-6 text-left shadow-sm">
            <Alert variant="error">{error || 'Unable to load event details.'}</Alert>
            <div className="mt-4">
              <Button variant="secondary" onClick={triggerReload}>
                Retry
              </Button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="pb-24 lg:pb-0">
      {/* Dark navy page header band */}
      <section className="border-b border-ink-800 bg-gradient-to-b from-ink-900 to-ink-800 text-white">
        <div className="mx-auto max-w-6xl space-y-5 px-4 py-8 sm:px-6 lg:pb-12">
          <div className="text-left">
            <Link
              to="/"
              className="inline-flex min-h-10 items-center gap-1.5 rounded px-1 text-sm font-medium text-on-dark-muted transition-colors hover:text-accent-light focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-500"
            >
              <ArrowLeft size={16} strokeWidth={1.75} aria-hidden="true" />
              <span>Back to events</span>
            </Link>
          </div>

          <div className="flex items-start gap-4 text-left lg:pr-80">
            <DateBlock date={event.date} muted={status === 'started'} />

            <div className="min-w-0 flex-1">
              <span
                className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-medium ${getCategoryStyle(
                  event.category
                )}`}
              >
                {capitalizeLabel(event.category)}
              </span>

              <h1 className="mt-2 text-2xl font-semibold leading-tight tracking-tight text-white break-words">
                {event.name}
              </h1>

              <div className="mt-3 space-y-1.5 text-sm text-on-dark-muted">
                <p className="flex items-start gap-2">
                  <MapPin
                    size={16}
                    strokeWidth={1.75}
                    className="mt-0.5 shrink-0 text-on-dark-muted"
                    aria-hidden="true"
                  />
                  <span className="min-w-0 break-words">{event.venue}</span>
                </p>
                <p className="flex items-start gap-2">
                  <Clock
                    size={16}
                    strokeWidth={1.75}
                    className="mt-0.5 shrink-0 text-on-dark-muted"
                    aria-hidden="true"
                  />
                  <span>{formatDateTime(event.date)}</span>
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Main content + overlapping sticky booking card */}
      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          {/* Left column: streamlined 4-row details list */}
          <section className="min-w-0 rounded-lg border border-border bg-surface p-6 text-left shadow-sm lg:col-span-2">
            <h2 className="text-lg font-medium leading-snug text-ink">
              Event details
            </h2>

            <dl className="mt-4 divide-y divide-border text-sm">
              <div className="flex flex-col gap-1 py-3 sm:flex-row sm:justify-between sm:gap-4">
                <dt className="text-muted">Category</dt>
                <dd>
                  <span
                    className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-medium ${getCategoryStyle(
                      event.category
                    )}`}
                  >
                    {capitalizeLabel(event.category)}
                  </span>
                </dd>
              </div>
              <div className="flex flex-col gap-1 py-3 sm:flex-row sm:justify-between sm:gap-4">
                <dt className="text-muted">Event code</dt>
                <dd className="font-mono text-xs font-medium text-ink break-words sm:text-right">
                  {event.eventCode}
                </dd>
              </div>
              <div className="flex flex-col gap-1 py-3 sm:flex-row sm:justify-between sm:gap-4">
                <dt className="text-muted">Seats available</dt>
                <dd className="font-medium text-ink">{event.seatsAvailable}</dd>
              </div>
              <div className="flex flex-col gap-1 py-3 sm:flex-row sm:justify-between sm:gap-4">
                <dt className="text-muted">Price per ticket</dt>
                <dd className="font-medium text-ink">{formatPrice(event.price)}</dd>
              </div>
            </dl>
          </section>

          {/* Right column: overlapping sticky booking card on desktop */}
          <aside className="relative z-10 hidden h-fit rounded-lg border border-border bg-surface p-6 text-left shadow-sm lg:-mt-20 lg:sticky lg:top-20 lg:block">
            <div className="flex items-baseline gap-1.5">
              <p className="text-2xl font-semibold leading-tight text-ink">
                {formatPrice(event.price)}
              </p>
              {!isFree && <span className="text-xs text-muted">per ticket</span>}
            </div>

            <div className="mt-3">
              <span
                className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-medium ${seatSummary.pillClass}`}
              >
                {seatSummary.label}
              </span>
            </div>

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
      </div>

      {/* Fixed bottom booking bar on mobile */}
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-border bg-surface px-4 py-3 shadow-sm lg:hidden">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4">
          <div className="min-w-0 text-left">
            <div className="flex items-baseline gap-1.5">
              <span className="text-base font-semibold text-ink">
                {formatPrice(event.price)}
              </span>
              {!isFree && <span className="text-xs text-muted">per ticket</span>}
            </div>
            <span
              className={`mt-1 inline-block rounded-full px-2 py-0.5 text-xs font-medium ${seatSummary.pillClass}`}
            >
              {seatSummary.label}
            </span>
          </div>

          <Button
            variant="primary"
            disabled={!isBookable}
            onClick={() => setBookingDialogOpen(true)}
            className="shrink-0"
          >
            Book tickets
          </Button>
        </div>
      </div>

      <BookingDialog
        event={bookingDialogOpen ? event : null}
        onClose={() => setBookingDialogOpen(false)}
        onSuccess={handleBookingComplete}
      />
    </div>
  );
}

/**
 * Displays full details for a single event alongside a responsive ticket booking panel.
 */
export function EventDetails() {
  const { id } = useParams();
  return <EventDetailsContent key={id} id={id} />;
}

export default EventDetails;
