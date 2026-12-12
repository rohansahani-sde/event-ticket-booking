import { useState } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';
import { capitalizeLabel } from '../../utils/formatters';
import Alert from '../common/Alert';
import Button from '../common/Button';
import Input from '../common/Input';

const CATEGORIES = ['concert', 'conference', 'sports', 'theatre'];

/**
 * Compact filter bar for searching upcoming events by name, category, venue, dates, and price.
 */
export function EventFilters({
  filters,
  onFieldChange,
  onSearch,
  onClear,
  validationError,
  loading = false,
}) {
  const [showMoreFilters, setShowMoreFilters] = useState(false);

  const handleSubmit = (event) => {
    event.preventDefault();
    onSearch();
  };

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="rounded-lg border border-border bg-surface p-4"
    >
      {/* Primary search row */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <Input
            id="filter-name"
            name="name"
            label="Event name"
            placeholder="Search by event name"
            value={filters.name}
            onChange={(e) => onFieldChange('name', e.target.value)}
            disabled={loading}
          />
        </div>

        <div className="w-full text-left">
          <label
            htmlFor="filter-category"
            className="mb-1.5 block text-sm font-medium text-ink"
          >
            Category
          </label>
          <select
            id="filter-category"
            name="category"
            value={filters.category}
            onChange={(e) => onFieldChange('category', e.target.value)}
            disabled={loading}
            className="h-10 w-full rounded-lg border border-border bg-surface px-3 text-sm text-ink transition-colors focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20 disabled:cursor-not-allowed disabled:bg-neutral-bg disabled:text-muted"
          >
            <option value="">All categories</option>
            {CATEGORIES.map((category) => (
              <option key={category} value={category}>
                {capitalizeLabel(category)}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Collapsible extra filters on mobile; always visible on tablet and desktop */}
      <div
        id="extra-event-filters"
        className={`${
          showMoreFilters ? 'grid' : 'hidden'
        } mt-3 grid-cols-1 gap-3 sm:grid-cols-2 md:grid md:grid-cols-3 lg:grid-cols-5`}
      >
        <Input
          id="filter-venue"
          name="venue"
          label="Venue"
          placeholder="City or venue"
          value={filters.venue}
          onChange={(e) => onFieldChange('venue', e.target.value)}
          disabled={loading}
        />

        <Input
          id="filter-start-date"
          name="startDate"
          type="date"
          label="Start date"
          value={filters.startDate}
          onChange={(e) => onFieldChange('startDate', e.target.value)}
          disabled={loading}
        />

        <Input
          id="filter-end-date"
          name="endDate"
          type="date"
          label="End date"
          value={filters.endDate}
          onChange={(e) => onFieldChange('endDate', e.target.value)}
          disabled={loading}
        />

        <Input
          id="filter-min-price"
          name="minPrice"
          type="number"
          min="0"
          step="1"
          label="Min price"
          placeholder="0"
          value={filters.minPrice}
          onChange={(e) => onFieldChange('minPrice', e.target.value)}
          disabled={loading}
        />

        <Input
          id="filter-max-price"
          name="maxPrice"
          type="number"
          min="0"
          step="1"
          label="Max price"
          placeholder="Any"
          value={filters.maxPrice}
          onChange={(e) => onFieldChange('maxPrice', e.target.value)}
          disabled={loading}
        />
      </div>

      {validationError && (
        <Alert variant="error" className="mt-3">
          {validationError}
        </Alert>
      )}

      {/* Action bar */}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => setShowMoreFilters((prev) => !prev)}
          aria-expanded={showMoreFilters}
          aria-controls="extra-event-filters"
          className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-border bg-surface px-3 text-sm font-medium text-ink transition-colors hover:bg-neutral-bg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent md:hidden cursor-pointer"
        >
          {showMoreFilters ? (
            <>
              <span>Hide filters</span>
              <ChevronUp size={18} strokeWidth={1.75} aria-hidden="true" />
            </>
          ) : (
            <>
              <span>More filters</span>
              <ChevronDown size={18} strokeWidth={1.75} aria-hidden="true" />
            </>
          )}
        </button>

        <div className="flex items-center gap-2 md:ml-auto">
          <Button
            type="button"
            variant="secondary"
            onClick={onClear}
            disabled={loading}
          >
            Clear
          </Button>
          <Button type="submit" variant="primary" disabled={loading}>
            Search
          </Button>
        </div>
      </div>
    </form>
  );
}

export default EventFilters;
