import { useState } from 'react';
import { Search, SlidersHorizontal, X } from 'lucide-react';
import {
  EVENT_CATEGORIES,
  capitalizeLabel,
  formatPrice,
} from '../../utils/formatters';
import Alert from '../common/Alert';
import Button from '../common/Button';
import Input from '../common/Input';

const ADVANCED_FIELDS = ['venue', 'startDate', 'endDate', 'minPrice', 'maxPrice'];

/**
 * Format active filters into removable chip descriptors.
 */
function buildActiveFilterChips(appliedFilters) {
  const chips = [];

  if (appliedFilters.name?.trim()) {
    chips.push({ key: 'name', label: `Name: ${appliedFilters.name.trim()}` });
  }
  if (appliedFilters.category) {
    chips.push({
      key: 'category',
      label: `Category: ${capitalizeLabel(appliedFilters.category)}`,
    });
  }
  if (appliedFilters.venue?.trim()) {
    chips.push({ key: 'venue', label: `Venue: ${appliedFilters.venue.trim()}` });
  }
  if (appliedFilters.startDate) {
    chips.push({ key: 'startDate', label: `From: ${appliedFilters.startDate}` });
  }
  if (appliedFilters.endDate) {
    chips.push({ key: 'endDate', label: `To: ${appliedFilters.endDate}` });
  }
  if (appliedFilters.minPrice !== '') {
    chips.push({
      key: 'minPrice',
      label: `Min: ${formatPrice(appliedFilters.minPrice)}`,
    });
  }
  if (appliedFilters.maxPrice !== '') {
    chips.push({
      key: 'maxPrice',
      label: `Max: ${formatPrice(appliedFilters.maxPrice)}`,
    });
  }

  return chips;
}

/**
 * Search bar, category chips, and collapsible advanced filters designed for the dark page header band.
 */
export function EventFilters({
  filters,
  appliedFilters,
  onFieldChange,
  onCategorySelect,
  onSearch,
  onClearAll,
  validationError,
  loading = false,
}) {
  const [filtersOpen, setFiltersOpen] = useState(false);

  const activeAdvancedCount = ADVANCED_FIELDS.filter((field) => {
    const value = appliedFilters[field];
    return typeof value === 'string' ? value.trim() !== '' : Boolean(value);
  }).length;

  const handleSubmit = (event) => {
    event.preventDefault();
    onSearch();
  };

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4">
      {/* Wide search input + Search and Filters buttons */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
        <div className="min-w-0 flex-1 text-left">
          <label
            htmlFor="filter-name"
            className="mb-1.5 block text-sm font-medium text-on-dark-muted"
          >
            Search events
          </label>
          <div className="relative">
            <Search
              size={16}
              strokeWidth={1.75}
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted"
              aria-hidden="true"
            />
            <input
              id="filter-name"
              name="name"
              type="text"
              placeholder="Search by event name"
              value={filters.name}
              onChange={(e) => onFieldChange('name', e.target.value)}
              disabled={loading}
              className="h-10 min-w-0 w-full rounded-lg border border-input-border bg-surface pl-9 pr-3 text-sm text-ink placeholder:text-muted transition-colors focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/30 disabled:cursor-not-allowed disabled:bg-disabled-bg disabled:text-disabled-text"
            />
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Button
            type="submit"
            variant="primary"
            disabled={loading}
            className="flex-1 sm:flex-initial"
          >
            Search
          </Button>

          <Button
            type="button"
            variant="dark-outline"
            aria-expanded={filtersOpen}
            aria-controls="advanced-event-filters"
            onClick={() => setFiltersOpen((prev) => !prev)}
            disabled={loading}
            className="gap-1.5"
          >
            <SlidersHorizontal size={16} strokeWidth={1.75} aria-hidden="true" />
            <span>
              Filters{activeAdvancedCount > 0 ? ` (${activeAdvancedCount})` : ''}
            </span>
          </Button>
        </div>
      </div>

      {/* Category chips row */}
      <div
        role="group"
        aria-label="Filter by category"
        className="flex flex-wrap items-center gap-2"
      >
        <button
          type="button"
          aria-pressed={appliedFilters.category === ''}
          onClick={() => onCategorySelect('')}
          disabled={loading}
          className={`inline-flex h-10 items-center rounded-lg border px-3.5 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-500 disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer ${appliedFilters.category === ''
            ? 'border-white bg-white text-ink-950'
            : 'border-ink-700 bg-transparent text-on-dark-muted hover:border-on-dark-muted hover:text-white'
            }`}
        >
          All
        </button>

        {EVENT_CATEGORIES.map((category) => {
          const isSelected = appliedFilters.category === category;
          return (
            <button
              key={category}
              type="button"
              aria-pressed={isSelected}
              onClick={() => onCategorySelect(category)}
              disabled={loading}
              className={`inline-flex h-10 items-center rounded-lg border px-3.5 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-500 disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer ${isSelected
                ? 'border-white bg-white text-ink-950'
                : 'border-ink-700 bg-transparent text-on-dark-muted hover:border-on-dark-muted hover:text-white'
                }`}
            >
              {capitalizeLabel(category)}
            </button>
          );
        })}
      </div>

      {/* Collapsible advanced filters panel */}
      {filtersOpen && (
        <div
          id="advanced-event-filters"
          className="rounded-lg border border-border bg-bg p-4 text-ink shadow-sm"
        >
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5">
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

          <div className="mt-4 flex flex-wrap items-center justify-end gap-2">
            <Button
              type="button"
              variant="secondary"
              onClick={onClearAll}
              disabled={loading}
            >
              Clear
            </Button>
            <Button type="submit" variant="primary" disabled={loading}>
              Apply filters
            </Button>
          </div>
        </div>
      )}

      {validationError && <Alert variant="error">{validationError}</Alert>}
    </form>
  );
}

/**
 * Removable active filter chips and Clear all action rendered above the event results.
 */
export function ActiveFilterChips({
  appliedFilters,
  onRemoveFilter,
  onClearAll,
  loading = false,
}) {
  const activeChips = buildActiveFilterChips(appliedFilters);
  if (activeChips.length === 0) {
    return null;
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      {activeChips.map((chip) => (
        <button
          key={chip.key}
          type="button"
          onClick={() => onRemoveFilter(chip.key)}
          disabled={loading}
          aria-label={`Remove ${chip.label} filter`}
          className="inline-flex min-h-10 items-center gap-1.5 rounded-lg border border-border bg-surface px-3 text-xs text-ink shadow-sm transition-colors hover:bg-table-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer"
        >
          <span>{chip.label}</span>
          <X size={16} strokeWidth={1.75} aria-hidden="true" />
        </button>
      ))}

      <button
        type="button"
        onClick={onClearAll}
        disabled={loading}
        className="inline-flex min-h-10 items-center rounded px-2 text-xs font-medium text-muted underline underline-offset-4 transition-colors hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer"
      >
        Clear all
      </button>
    </div>
  );
}

export default EventFilters;
