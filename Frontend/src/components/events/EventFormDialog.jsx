import { useId, useRef, useState } from 'react';
import { X } from 'lucide-react';
import { useDialogAccessibility } from '../../hooks/useDialogAccessibility';
import api from '../../services/api';
import {
  EVENT_CATEGORIES,
  capitalizeLabel,
  toDateTimeLocalValue,
} from '../../utils/formatters';
import Alert from '../common/Alert';
import Button from '../common/Button';
import Input from '../common/Input';

/**
 * Validate event form values and return a map of field-level error messages.
 */
function validateEventForm(values, isEditing) {
  const errors = {};

  if (!values.eventCode.trim()) {
    errors.eventCode = 'Event code is required.';
  }

  if (!values.name.trim()) {
    errors.name = 'Event name is required.';
  }

  if (!values.venue.trim()) {
    errors.venue = 'Venue is required.';
  }

  if (!values.category) {
    errors.category = 'Category is required.';
  }

  if (!values.date) {
    errors.date = 'Date and time are required.';
  } else if (Number.isNaN(new Date(values.date).getTime())) {
    errors.date = 'Enter a valid date and time.';
  }

  const trimmedPrice = values.price.trim();
  const parsedPrice = Number(trimmedPrice);
  if (trimmedPrice === '') {
    errors.price = 'Price is required.';
  } else if (Number.isNaN(parsedPrice) || parsedPrice < 0) {
    errors.price = 'Price must be 0 or more.';
  }

  if (!isEditing) {
    const trimmedSeats = values.seatsAvailable.trim();
    const parsedSeats = Number.parseInt(trimmedSeats, 10);
    if (trimmedSeats === '') {
      errors.seatsAvailable = 'Seats available is required.';
    } else if (!/^\d+$/.test(trimmedSeats) || parsedSeats < 0) {
      errors.seatsAvailable = 'Seats must be a whole number of 0 or more.';
    }
  }

  return errors;
}

/**
 * Inner modal content keyed by mode/event so initial values populate cleanly on open.
 */
function EventFormDialogContent({ event, onClose, onSuccess }) {
  const isEditing = Boolean(event);
  const titleId = useId();
  const categorySelectId = useId();
  const categoryErrorId = `${categorySelectId}-error`;
  const eventCodeInputRef = useRef(null);

  const [values, setValues] = useState(() => ({
    eventCode: event?.eventCode || '',
    name: event?.name || '',
    venue: event?.venue || '',
    category: event?.category || '',
    date: event ? toDateTimeLocalValue(event.date) : '',
    price:
      event?.price !== undefined && event?.price !== null
        ? String(event.price)
        : '',
    seatsAvailable: '',
  }));

  const [fieldErrors, setFieldErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useDialogAccessibility({
    isOpen: true,
    initialFocusRef: eventCodeInputRef,
    onClose,
    disabled: submitting,
  });

  const handleChange = (field, nextValue) => {
    setValues((prev) => ({ ...prev, [field]: nextValue }));
    if (fieldErrors[field]) {
      setFieldErrors((prev) => ({ ...prev, [field]: '' }));
    }
  };

  const handleBackdropClick = (e) => {
    if (e.target === e.currentTarget && !submitting) {
      onClose();
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerError('');

    const errors = validateEventForm(values, isEditing);
    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) {
      return;
    }

    const payload = {
      eventCode: values.eventCode.trim(),
      name: values.name.trim(),
      venue: values.venue.trim(),
      category: values.category,
      date: new Date(values.date).toISOString(),
      price: Number(values.price),
    };

    if (!isEditing) {
      payload.seatsAvailable = Number.parseInt(values.seatsAvailable.trim(), 10);
    }

    setSubmitting(true);
    try {
      if (isEditing) {
        await api.put(`/events/${event._id}`, payload);
      } else {
        await api.post('/events', payload);
      }
      onSuccess(isEditing ? 'updated' : 'created');
    } catch (err) {
      const message =
        err?.response?.data?.message ||
        err?.message ||
        `Unable to ${isEditing ? 'update' : 'create'} event.`;
      setServerError(message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-ink-950/60 px-4 py-6"
      onClick={handleBackdropClick}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-xl border border-border bg-surface p-5 text-left shadow-xl sm:p-6"
      >
        <div className="flex items-start justify-between gap-3">
          <h2 id={titleId} className="text-lg font-medium leading-snug text-ink">
            {isEditing ? 'Edit event' : 'Add event'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            disabled={submitting}
            aria-label="Close dialog"
            className="inline-flex h-10 w-10 -my-2 -mr-2 shrink-0 items-center justify-center rounded-lg text-muted transition-colors hover:bg-table-hover hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer"
          >
            <X size={18} strokeWidth={1.75} aria-hidden="true" />
          </button>
        </div>

        {serverError && (
          <Alert variant="error" className="mt-4">
            {serverError}
          </Alert>
        )}

        <form onSubmit={handleSubmit} noValidate className="mt-5 space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Input
              ref={eventCodeInputRef}
              name="eventCode"
              label="Event code"
              placeholder="EVT-101"
              value={values.eventCode}
              onChange={(e) => handleChange('eventCode', e.target.value)}
              error={fieldErrors.eventCode}
              disabled={submitting}
              required
            />

            <div className="w-full text-left">
              <label
                htmlFor={categorySelectId}
                className="mb-1.5 block text-sm font-medium text-ink"
              >
                Category
              </label>
              <select
                id={categorySelectId}
                name="category"
                value={values.category}
                onChange={(e) => handleChange('category', e.target.value)}
                disabled={submitting}
                aria-invalid={fieldErrors.category ? 'true' : undefined}
                aria-describedby={fieldErrors.category ? categoryErrorId : undefined}
                className={`h-10 w-full rounded-lg border bg-surface px-3 text-sm text-ink transition-colors focus:outline-none focus:ring-2 disabled:cursor-not-allowed disabled:bg-disabled-bg disabled:text-disabled-text ${
                  fieldErrors.category
                    ? 'border-danger focus:border-danger focus:ring-danger/20'
                    : 'border-input-border focus:border-accent focus:ring-accent/20'
                }`}
              >
                <option value="">Select category</option>
                {EVENT_CATEGORIES.map((category) => (
                  <option key={category} value={category}>
                    {capitalizeLabel(category)}
                  </option>
                ))}
              </select>
              {fieldErrors.category && (
                <p id={categoryErrorId} className="mt-1.5 text-xs text-danger">
                  {fieldErrors.category}
                </p>
              )}
            </div>
          </div>

          <Input
            name="name"
            label="Name"
            placeholder="Rock Night"
            value={values.name}
            onChange={(e) => handleChange('name', e.target.value)}
            error={fieldErrors.name}
            disabled={submitting}
            required
          />

          <Input
            name="venue"
            label="Venue"
            placeholder="City Arena, Mumbai"
            value={values.venue}
            onChange={(e) => handleChange('venue', e.target.value)}
            error={fieldErrors.venue}
            disabled={submitting}
            required
          />

          <Input
            name="date"
            type="datetime-local"
            label="Date and time"
            value={values.date}
            onChange={(e) => handleChange('date', e.target.value)}
            error={fieldErrors.date}
            disabled={submitting}
            required
          />

          <div className={`grid grid-cols-1 gap-4 ${!isEditing ? 'sm:grid-cols-2' : ''}`}>
            <Input
              name="price"
              type="number"
              min="0"
              step="any"
              label="Price (INR)"
              placeholder="0"
              value={values.price}
              onChange={(e) => handleChange('price', e.target.value)}
              error={fieldErrors.price}
              disabled={submitting}
              required
            />

            {!isEditing && (
              <Input
                name="seatsAvailable"
                type="number"
                min="0"
                step="1"
                inputMode="numeric"
                label="Seats available"
                placeholder="100"
                value={values.seatsAvailable}
                onChange={(e) => handleChange('seatsAvailable', e.target.value)}
                error={fieldErrors.seatsAvailable}
                disabled={submitting}
                required
              />
            )}
          </div>

          <div className="flex flex-wrap items-center justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="secondary"
              onClick={onClose}
              disabled={submitting}
            >
              Cancel
            </Button>
            <Button type="submit" variant="primary" disabled={submitting}>
              {submitting
                ? isEditing
                  ? 'Saving...'
                  : 'Creating...'
                : isEditing
                  ? 'Save changes'
                  : 'Create event'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}

/**
 * Accessible modal dialog for creating a new event or editing an existing event.
 */
export function EventFormDialog({ open, event, onClose, onSuccess }) {
  if (!open) {
    return null;
  }

  return (
    <EventFormDialogContent
      key={event?._id || 'create'}
      event={event}
      onClose={onClose}
      onSuccess={onSuccess}
    />
  );
}

export default EventFormDialog;
