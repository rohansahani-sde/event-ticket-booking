import { useEffect, useId, useRef, useState } from 'react';
import { Minus, Plus } from 'lucide-react';
import api from '../../services/api';
import { formatDateTime, formatPrice } from '../../utils/formatters';
import Alert from '../common/Alert';
import Button from '../common/Button';

/**
 * Inner dialog content mounted per selected event so form state initializes cleanly.
 */
function BookingDialogContent({ event, onClose, onSuccess }) {
  const titleId = useId();
  const quantityInputRef = useRef(null);

  const maxSeats = Math.max(1, Number(event.seatsAvailable) || 1);

  const [ticketInput, setTicketInput] = useState('1');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  // Move focus inside the dialog and lock body scroll while the modal is open.
  useEffect(() => {
    const previousFocusedElement = document.activeElement;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const focusTimer = window.setTimeout(() => {
      quantityInputRef.current?.focus();
    }, 0);

    return () => {
      window.clearTimeout(focusTimer);
      document.body.style.overflow = previousOverflow;
      if (previousFocusedElement && typeof previousFocusedElement.focus === 'function') {
        previousFocusedElement.focus();
      }
    };
  }, []);

  // Close the dialog when Escape is pressed unless a booking request is in flight.
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && !submitting) {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [submitting, onClose]);

  const parsedNumber = Number.parseInt(ticketInput, 10);
  const validTickets = Number.isNaN(parsedNumber)
    ? 1
    : Math.min(maxSeats, Math.max(1, parsedNumber));

  const isInputValid =
    ticketInput !== '' &&
    /^\d+$/.test(ticketInput) &&
    parsedNumber >= 1 &&
    parsedNumber <= maxSeats;

  const totalAmount = Number(event.price) * validTickets;

  const handleStep = (delta) => {
    setError('');
    const nextValue = Math.min(maxSeats, Math.max(1, validTickets + delta));
    setTicketInput(String(nextValue));
  };

  const handleInputChange = (e) => {
    setError('');
    // Allow digits only so ticket quantity remains a whole number.
    const digitsOnly = e.target.value.replace(/[^0-9]/g, '');
    setTicketInput(digitsOnly);
  };

  const handleInputBlur = () => {
    if (ticketInput === '' || Number.isNaN(parsedNumber)) {
      setTicketInput('1');
      return;
    }
    const clamped = Math.min(maxSeats, Math.max(1, parsedNumber));
    setTicketInput(String(clamped));
  };

  const handleBackdropClick = (e) => {
    if (e.target === e.currentTarget && !submitting) {
      onClose();
    }
  };

  const handleConfirm = async (e) => {
    e.preventDefault();
    setError('');

    if (!isInputValid) {
      setError(`Enter a whole number between 1 and ${maxSeats}.`);
      return;
    }

    setSubmitting(true);
    try {
      await api.post(`/events/${event._id}/book`, { tickets: parsedNumber });
      onSuccess(event, parsedNumber);
    } catch (err) {
      const message =
        err?.response?.data?.message || err?.message || 'Unable to complete booking.';
      setError(message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-ink/40 px-4 py-6"
      onClick={handleBackdropClick}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="w-full max-w-md rounded-lg border border-border bg-surface p-6 text-left"
      >
        <h2 id={titleId} className="text-lg font-medium leading-snug text-ink">
          {event.name}
        </h2>

        <div className="mt-2 space-y-1 text-sm text-muted">
          <p>{formatDateTime(event.date)}</p>
          <p>
            Price per ticket:{' '}
            <span className="font-medium text-ink">{formatPrice(event.price)}</span>
          </p>
        </div>

        <form onSubmit={handleConfirm} noValidate className="mt-5 space-y-5">
          <div>
            <label
              htmlFor="booking-ticket-count"
              className="mb-1.5 block text-sm font-medium text-ink"
            >
              Tickets ({event.seatsAvailable} available)
            </label>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => handleStep(-1)}
                disabled={submitting || validTickets <= 1}
                aria-label="Decrease tickets"
                className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-border bg-surface text-ink transition-colors hover:bg-neutral-bg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer"
              >
                <Minus size={18} strokeWidth={1.75} aria-hidden="true" />
              </button>

              <input
                ref={quantityInputRef}
                id="booking-ticket-count"
                name="tickets"
                type="number"
                inputMode="numeric"
                min={1}
                max={maxSeats}
                step={1}
                value={ticketInput}
                onChange={handleInputChange}
                onBlur={handleInputBlur}
                disabled={submitting}
                className="h-10 w-24 rounded-lg border border-border bg-surface px-3 text-center text-sm text-ink focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20 disabled:cursor-not-allowed disabled:bg-neutral-bg disabled:text-muted"
              />

              <button
                type="button"
                onClick={() => handleStep(1)}
                disabled={submitting || validTickets >= maxSeats}
                aria-label="Increase tickets"
                className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-border bg-surface text-ink transition-colors hover:bg-neutral-bg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer"
              >
                <Plus size={18} strokeWidth={1.75} aria-hidden="true" />
              </button>
            </div>
          </div>

          <div className="flex items-center justify-between border-t border-border pt-4">
            <span className="text-sm text-muted">Total</span>
            <span className="text-base font-semibold text-ink">
              {formatPrice(totalAmount)}
            </span>
          </div>

          {error && <Alert variant="error">{error}</Alert>}

          <div className="flex flex-wrap items-center justify-end gap-2">
            <Button
              type="button"
              variant="secondary"
              onClick={onClose}
              disabled={submitting}
            >
              Cancel
            </Button>
            <Button type="submit" variant="primary" disabled={submitting}>
              {submitting ? 'Booking...' : 'Confirm booking'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}

/**
 * Accessible modal dialog for selecting ticket quantity and confirming an event booking.
 */
export function BookingDialog({ event, onClose, onSuccess }) {
  if (!event) {
    return null;
  }

  return (
    <BookingDialogContent
      key={event._id}
      event={event}
      onClose={onClose}
      onSuccess={onSuccess}
    />
  );
}

export default BookingDialog;
