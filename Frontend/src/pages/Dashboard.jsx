import { useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Ticket } from 'lucide-react';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { useEvents } from '../hooks/useEvents';
import { EVENT_CATEGORIES } from '../utils/formatters';
import Alert from '../components/common/Alert';
import Button from '../components/common/Button';
import BookingDialog from '../components/events/BookingDialog';
import EventCard from '../components/events/EventCard';
import EventFilters, {
  ActiveFilterChips,
} from '../components/events/EventFilters';

const EMPTY_FILTERS = {
  name: '',
  venue: '',
  category: '',
  startDate: '',
  endDate: '',
  minPrice: '',
  maxPrice: '',
};

const SORT_OPTIONS = [
  { value: 'date-asc', label: 'Date (soonest first)' },
  { value: 'price-asc', label: 'Price (low to high)' },
  { value: 'price-desc', label: 'Price (high to low)' },
];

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
 * Skeleton cards matching the EventCard navy DateBlock layout while loading.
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
          className="rounded-lg border border-border bg-surface p-5 shadow-sm animate-pulse"
        >
          <div className="flex items-start gap-4">
            <div className="h-14 w-14 shrink-0 rounded-lg bg-skeleton" />
            <div className="min-w-0 flex-1 space-y-2">
              <div className="h-5 w-20 rounded-full bg-skeleton" />
              <div className="h-5 w-3/4 rounded bg-skeleton" />
              <div className="h-3.5 w-2/3 rounded bg-skeleton" />
              <div className="h-3.5 w-1/3 rounded bg-skeleton" />
            </div>
          </div>

          <div className="mt-4 flex items-end justify-between border-t border-border pt-4">
            <div className="space-y-1.5">
              <div className="h-4 w-20 rounded bg-skeleton" />
              <div className="h-5 w-24 rounded-full bg-skeleton" />
            </div>
            <div className="h-10 w-20 rounded-lg bg-skeleton" />
          </div>
        </div>
      ))}
    </div>
  );
}

/**
 * Normalize a category query parameter to a supported category or empty string.
 */
function normalizeCategoryParam(value) {
  if (!value) {
    return '';
  }
  const lowered = value.toLowerCase();
  return EVENT_CATEGORIES.includes(lowered) ? lowered : '';
}

/**
 * Events dashboard with a dark navy header band, search, category chips, sorting, and booking.
 */
export function Dashboard() {
  useDocumentTitle('Upcoming events');
  const { events, loading, error, fetchEvents } = useEvents();
  const [searchParams, setSearchParams] = useSearchParams();

  const urlCategory = normalizeCategoryParam(searchParams.get('category'));
  const [filters, setFilters] = useState(() => ({
    ...EMPTY_FILTERS,
    category: urlCategory,
  }));
  const [appliedFilters, setAppliedFilters] = useState(() => ({
    ...EMPTY_FILTERS,
    category: urlCategory,
  }));
  const [sortBy, setSortBy] = useState('date-asc');
  const [filterError, setFilterError] = useState('');
  const [selectedEvent, setSelectedEvent] = useState(null);

  const hasMountedRef = useRef(false);
  const lastHandledCategoryRef = useRef(urlCategory);

  // Fetch initial events and react when the ?category query param changes externally (e.g. footer links).
  useEffect(() => {
    if (!hasMountedRef.current) {
      hasMountedRef.current = true;
      lastHandledCategoryRef.current = urlCategory;
      fetchEvents({ ...EMPTY_FILTERS, category: urlCategory });
      return;
    }

    if (urlCategory !== lastHandledCategoryRef.current) {
      lastHandledCategoryRef.current = urlCategory;
      const nextFilters = { ...EMPTY_FILTERS, category: urlCategory };
      setFilters(nextFilters);
      setAppliedFilters(nextFilters);
      setFilterError('');
      fetchEvents(nextFilters);
    }
  }, [urlCategory, fetchEvents]);

  const sortedEvents = useMemo(() => {
    const items = [...events];
    if (sortBy === 'price-asc') {
      items.sort((a, b) => Number(a.price) - Number(b.price));
    } else if (sortBy === 'price-desc') {
      items.sort((a, b) => Number(b.price) - Number(a.price));
    } else {
      items.sort(
        (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()
      );
    }
    return items;
  }, [events, sortBy]);

  const syncCategoryQuery = (category) => {
    lastHandledCategoryRef.current = category;
    if (category) {
      setSearchParams({ category }, { replace: true });
    } else if (searchParams.has('category')) {
      setSearchParams({}, { replace: true });
    }
  };

  const applyAndFetch = (nextFilters) => {
    const validationMessage = validateFilterRange(nextFilters);
    if (validationMessage) {
      setFilterError(validationMessage);
      return;
    }

    setFilterError('');
    setAppliedFilters(nextFilters);
    syncCategoryQuery(nextFilters.category);
    fetchEvents(nextFilters);
  };

  const handleFieldChange = (field, value) => {
    setFilters((prev) => ({ ...prev, [field]: value }));
    if (filterError) {
      setFilterError('');
    }
  };

  const handleCategorySelect = (category) => {
    const nextFilters = { ...filters, category };
    setFilters(nextFilters);
    applyAndFetch(nextFilters);
  };

  const handleSearch = () => {
    applyAndFetch(filters);
  };

  const handleRemoveFilter = (key) => {
    const nextFilters = { ...appliedFilters, [key]: '' };
    setFilters((prev) => ({ ...prev, [key]: '' }));
    applyAndFetch(nextFilters);
  };

  const handleClearAll = () => {
    setFilters(EMPTY_FILTERS);
    setAppliedFilters(EMPTY_FILTERS);
    setFilterError('');
    syncCategoryQuery('');
    fetchEvents(EMPTY_FILTERS);
  };

  const handleRetry = () => {
    fetchEvents(appliedFilters);
  };

  const handleBookingComplete = () => {
    setSelectedEvent(null);
    fetchEvents(appliedFilters);
  };

  const countText = loading
    ? 'Loading events...'
    : `${sortedEvents.length} ${sortedEvents.length === 1 ? 'event' : 'events'}`;

  return (
    <div>
      {/* Dark navy header band */}
      <section className="border-b border-ink-800 bg-gradient-to-b from-ink-900 to-ink-800 text-white">
        <div className="mx-auto max-w-6xl space-y-6 px-4 py-8 sm:px-6">
          <div className="text-left">
            <h1 className="text-2xl font-semibold leading-tight tracking-tight text-white">
              Upcoming events
            </h1>
            <p className="mt-1.5 text-sm text-on-dark-muted">
              Find and book tickets for events near you.
            </p>
          </div>

          <EventFilters
            filters={filters}
            appliedFilters={appliedFilters}
            onFieldChange={handleFieldChange}
            onCategorySelect={handleCategorySelect}
            onSearch={handleSearch}
            onClearAll={handleClearAll}
            validationError={filterError}
            loading={loading}
          />
        </div>
      </section>

      {/* Main light content area */}
      <div className="mx-auto max-w-6xl space-y-6 px-4 py-8 sm:px-6">
        <ActiveFilterChips
          appliedFilters={appliedFilters}
          onRemoveFilter={handleRemoveFilter}
          onClearAll={handleClearAll}
          loading={loading}
        />

        {/* Result count and client-side sort control */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm text-muted">{countText}</p>

          <div className="flex items-center gap-2">
            <label htmlFor="sort-events" className="text-sm text-muted">
              Sort by
            </label>
            <select
              id="sort-events"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="h-10 rounded-lg border border-input-border bg-surface px-3 text-sm text-ink transition-colors focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20"
            >
              {SORT_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {error && !loading && (
          <div className="rounded-lg border border-border bg-surface p-6 text-left shadow-sm">
            <Alert variant="error">{error}</Alert>
            <div className="mt-4">
              <Button variant="secondary" onClick={handleRetry}>
                Retry
              </Button>
            </div>
          </div>
        )}

        {loading && <EventGridSkeleton />}

        {!loading && !error && sortedEvents.length === 0 && (
          <div className="flex flex-col items-center justify-center rounded-lg border border-border bg-surface px-6 py-12 text-center shadow-sm">
            <Ticket size={18} strokeWidth={1.75} className="text-icon-muted" aria-hidden="true" />
            <p className="mt-3 text-sm text-muted">No events match your filters.</p>
            <div className="mt-5">
              <Button variant="secondary" onClick={handleClearAll}>
                Clear filters
              </Button>
            </div>
          </div>
        )}

        {!loading && !error && sortedEvents.length > 0 && (
          <div className="grid grid-cols-1 gap-4 sm:gap-6 md:grid-cols-2 lg:grid-cols-3">
            {sortedEvents.map((event) => (
              <EventCard
                key={event._id}
                event={event}
                onBook={setSelectedEvent}
              />
            ))}
          </div>
        )}
      </div>

      <BookingDialog
        event={selectedEvent}
        onClose={() => setSelectedEvent(null)}
        onSuccess={handleBookingComplete}
      />
    </div>
  );
}

export default Dashboard;
