import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { useEvents } from '../hooks/useEvents';
import Alert from '../components/common/Alert';
import Button from '../components/common/Button';
import BookingDialog from '../components/events/BookingDialog';
import EventCard from '../components/events/EventCard';
import EventFilters from '../components/events/EventFilters';

const EMPTY_FILTERS = {
  name: '',
  venue: '',
  category: '',
  startDate: '',
  endDate: '',
  minPrice: '',
  maxPrice: '',
};

/**
 * Validate date and price filter ranges before querying the backend.
 */
function validateFilterRange(filters) {
  if (filters.startDate && filters.endDate && filters.startDate > filters.endDate) {
    return 'Start date cannot be after end date.';
  }

  const hasMinPrice = filters.minPrice !== '';
  const hasMaxPrice = filters.maxPrice !== '';
  const minPrice = Number(filters.minPrice);
  const maxPrice = Number(filters.maxPrice);

  if ((hasMinPrice && minPrice < 0) || (hasMaxPrice && maxPrice < 0)) {
    return 'Price filters cannot be negative.';
  }

  if (hasMinPrice && hasMaxPrice && minPrice > maxPrice) {
    return 'Minimum price cannot be greater than maximum price.';
  }

  return '';
}

/**
 * Placeholder skeleton cards displayed while events are loading.
 */
function EventGridSkeleton() {
  return (
    <div
      aria-label="Loading events"
      className="grid grid-cols-1 gap-4 sm:gap-6 md:grid-cols-2 lg:grid-cols-3"
    >
      {Array.from({ length: 6 }).map((_, index) => (
        <div
          key={index}
          className="rounded-lg border border-border bg-surface p-5 animate-pulse"
        >
          <div className="h-3 w-16 rounded bg-neutral-bg" />
          <div className="mt-3 h-5 w-3/4 rounded bg-neutral-bg" />
          <div className="mt-3 h-4 w-1/2 rounded bg-neutral-bg" />
          <div className="mt-2 h-4 w-2/3 rounded bg-neutral-bg" />
          <div className="mt-6 flex items-center justify-between border-t border-border pt-4">
            <div className="space-y-1.5">
              <div className="h-4 w-16 rounded bg-neutral-bg" />
              <div className="h-3 w-20 rounded bg-neutral-bg" />
            </div>
            <div className="h-10 w-20 rounded-lg bg-neutral-bg" />
          </div>
        </div>
      ))}
    </div>
  );
}

/**
 * Events dashboard displaying upcoming events with search, filters, and ticket booking.
 */
export function Dashboard() {
  const { events, loading, error, fetchEvents } = useEvents();

  const [filters, setFilters] = useState(EMPTY_FILTERS);
  const [appliedFilters, setAppliedFilters] = useState(EMPTY_FILTERS);
  const [filterError, setFilterError] = useState('');
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [successMessage, setSuccessMessage] = useState('');

  // Load upcoming events on initial render.
  useEffect(() => {
    fetchEvents(EMPTY_FILTERS);
  }, [fetchEvents]);

  const handleFieldChange = (field, value) => {
    setFilters((prev) => ({ ...prev, [field]: value }));
    if (filterError) {
      setFilterError('');
    }
  };

  const handleSearch = () => {
    const validationMessage = validateFilterRange(filters);
    if (validationMessage) {
      setFilterError(validationMessage);
      return;
    }

    setFilterError('');
    setAppliedFilters(filters);
    fetchEvents(filters);
  };

  const handleClear = () => {
    setFilters(EMPTY_FILTERS);
    setAppliedFilters(EMPTY_FILTERS);
    setFilterError('');
    fetchEvents(EMPTY_FILTERS);
  };

  const handleRetry = () => {
    fetchEvents(appliedFilters);
  };

  const handleBookingSuccess = (bookedEvent, ticketCount) => {
    setSelectedEvent(null);
    const unit = ticketCount === 1 ? 'ticket' : 'tickets';
    setSuccessMessage(`Booked ${ticketCount} ${unit} for ${bookedEvent.name}`);
    fetchEvents(appliedFilters);
  };

  const resultsSubtitle = loading
    ? 'Loading events...'
    : `${events.length} ${events.length === 1 ? 'event' : 'events'}`;

  return (
    <div className="space-y-6">
      <div className="text-left">
        <h1 className="text-2xl font-semibold leading-tight tracking-tight text-ink">
          Upcoming events
        </h1>
        <p className="mt-1 text-sm text-muted">{resultsSubtitle}</p>
      </div>

      {successMessage && (
        <Alert variant="success" className="items-center justify-between">
          <div className="flex items-center justify-between gap-4 w-full">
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

      <EventFilters
        filters={filters}
        onFieldChange={handleFieldChange}
        onSearch={handleSearch}
        onClear={handleClear}
        validationError={filterError}
        loading={loading}
      />

      {error && !loading && (
        <div className="rounded-lg border border-border bg-surface p-6 text-left">
          <Alert variant="error">{error}</Alert>
          <div className="mt-4">
            <Button variant="secondary" onClick={handleRetry}>
              Retry
            </Button>
          </div>
        </div>
      )}

      {loading && <EventGridSkeleton />}

      {!loading && !error && events.length === 0 && (
        <div className="rounded-lg border border-border bg-surface p-6 text-left">
          <p className="text-sm text-muted">No events match your filters.</p>
          <div className="mt-4">
            <Button variant="secondary" onClick={handleClear}>
              Clear filters
            </Button>
          </div>
        </div>
      )}

      {!loading && !error && events.length > 0 && (
        <div className="grid grid-cols-1 gap-4 sm:gap-6 md:grid-cols-2 lg:grid-cols-3">
          {events.map((event) => (
            <EventCard
              key={event._id}
              event={event}
              onBook={setSelectedEvent}
            />
          ))}
        </div>
      )}

      <BookingDialog
        event={selectedEvent}
        onClose={() => setSelectedEvent(null)}
        onSuccess={handleBookingSuccess}
      />
    </div>
  );
}

export default Dashboard;
