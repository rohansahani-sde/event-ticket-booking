import { useCallback, useId, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Check, Plus, X } from 'lucide-react';
import { useDialogAccessibility } from '../../hooks/useDialogAccessibility';
import api from '../../services/api';
import {
  formatBookingRef,
  formatDateTime,
  formatPrice,
} from '../../utils/formatters';
import Alert from '../common/Alert';
import Button from '../common/Button';

/**
 * Inner dialog content mounted per selected event so form and confirmation states stay isolated.
 */
function BookingDialogContent({ event, onClose, onSuccess }) {
  const titleId = useId();
  const quantityInputRef = useRef(null);

  const maxSeats = Math.max(1, Number(event.seatsAvailable) || 1);

  const [ticketInput, setTicketInput] = useState('1');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [confirmedBooking, setConfirmedBooking] = useState(null);

  const handleCloseAction = useCallback(() => {
    if (confirmedBooking) {
      const confirmedTickets =
        Number(confirmedBooking.tickets) || Number.parseInt(ticketInput, 10) || 1;
      onSuccess(event, confirmedTickets);
      return;
    }
    onClose();
  }, [confirmedBooking, event, onClose, onSuccess, ticketInput]);

  useDialogAccessibility({
    isOpen: true,
    initialFocusRef: quantityInputRef,
    onClose: handleCloseAction,
    disabled: submitting,
  });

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
  const isFree = Number(event.price) === 0;

  const handleStep = (delta) => {
    setError('');
    const nextValue = Math.min(maxSeats, Math.max(1, validTickets + delta));
    setTicketInput(String(nextValue));
  };

  const handleInputChange = (e) => {
    setError('');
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
      handleCloseAction();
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
      const response = await api.post(`/events/${event._id}/book`, {
        tickets: parsedNumber,
      });
      const bookingRecord = response.data?.booking || response.data || {};
      setConfirmedBooking({
        _id: bookingRecord._id,
        tickets: bookingRecord.tickets ?? parsedNumber,
        totalPrice: bookingRecord.totalPrice ?? Number(event.price) * parsedNumber,
      });
    } catch (err) {
      const message =
        err?.response?.data?.message || err?.message || 'Unable to complete booking.';
      setError(message);
    } finally {
      setSubmitting(false);
    }
  };

  if (confirmedBooking) {
    const confirmedTickets = Number(confirmedBooking.tickets) || validTickets;
    const bookingRef = formatBookingRef(confirmedBooking._id);

    return (
      <div
        className="fixed inset-0 z-50 flex items-center justify-center bg-ink-950/60 px-4 py-6"
        onClick={handleBackdropClick}
      >
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby={titleId}
          className="max-h-[90vh] w-full max-w-md overflow-y-auto rounded-xl border border-border bg-surface p-5 text-left shadow-xl sm:p-6"
        >
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3">
              <div
                aria-hidden="true"
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-success-bg text-success"
              >
                <Check size={18} strokeWidth={1.75} />
              </div>
              <h2 id={titleId} className="text-lg font-medium leading-snug text-ink">
                Booking confirmed
              </h2>
            </div>

            <button
              type="button"
              onClick={handleCloseAction}
              aria-label="Close dialog"
              className="inline-flex h-10 w-10 -my-2 -mr-2 shrink-0 items-center justify-center rounded-lg text-muted transition-colors hover:bg-table-hover hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent cursor-pointer"
            >
              <X size={18} strokeWidth={1.75} aria-hidden="true" />
            </button>
          </div>

          <dl className="mt-5 divide-y divide-border rounded-lg border border-border bg-bg px-4 text-sm">
            <div className="flex justify-between gap-4 py-3">
              <dt className="text-muted">Event</dt>
              <dd className="min-w-0 text-right font-medium text-ink break-words">
                {event.name}
              </dd>
            </div>
            <div className="flex justify-between gap-4 py-3">
              <dt className="text-muted">Date and time</dt>
              <dd className="text-right font-medium text-ink">
                {formatDateTime(event.date)}
              </dd>
            </div>
            <div className="flex justify-between gap-4 py-3">
              <dt className="text-muted">Tickets</dt>
              <dd className="text-right font-medium text-ink">
                {confirmedTickets} {confirmedTickets === 1 ? 'ticket' : 'tickets'}
              </dd>
            </div>
            <div className="flex justify-between gap-4 py-3">
              <dt className="text-muted">Total paid</dt>
              <dd className="text-right font-semibold text-ink">
                {formatPrice(confirmedBooking.totalPrice)}
              </dd>
            </div>
            {bookingRef && (
              <div className="flex justify-between gap-4 py-3">
                <dt className="text-muted">Booking reference</dt>
                <dd className="text-right font-mono text-xs font-medium text-ink">
                  #{bookingRef}
                </dd>
              </div>
            )}
          </dl>

          <div className="mt-6 flex flex-wrap items-center justify-end gap-2">
            <Button
              type="button"
              variant="secondary"
              onClick={() => onSuccess(event, confirmedTickets)}
            >
              Done
            </Button>
            <Link
              to="/bookings"
              className="inline-flex h-10 items-center justify-center rounded-lg bg-accent px-4 text-sm font-medium text-white transition-colors hover:bg-accent-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2"
            >
              View my bookings
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-ink-950/60 px-4 py-6"
      onClick={handleBackdropClick}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="max-h-[90vh] w-full max-w-md overflow-y-auto rounded-xl border border-border bg-surface p-5 text-left shadow-xl sm:p-6"
      >
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h2 id={titleId} className="text-lg font-medium leading-snug text-ink break-words">
              {event.name}
            </h2>
            <p className="mt-1 text-sm text-muted">{formatDateTime(event.date)}</p>
          </div>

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
                className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-input-border bg-surface text-base font-medium text-ink transition-colors hover:bg-table-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent disabled:cursor-not-allowed disabled:bg-disabled-bg disabled:text-disabled-text cursor-pointer"
              >
                <span aria-hidden="true">-</span>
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
                className="h-10 w-24 rounded-lg border border-input-border bg-surface px-3 text-center text-sm text-ink focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20 disabled:cursor-not-allowed disabled:bg-disabled-bg disabled:text-disabled-text"
              />

              <button
                type="button"
                onClick={() => handleStep(1)}
                disabled={submitting || validTickets >= maxSeats}
                aria-label="Increase tickets"
                className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-input-border bg-surface text-ink transition-colors hover:bg-table-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent disabled:cursor-not-allowed disabled:bg-disabled-bg disabled:text-disabled-text cursor-pointer"
              >
                <Plus size={16} strokeWidth={1.75} aria-hidden="true" />
              </button>
            </div>
          </div>

          {/* Order summary */}
          <div className="space-y-2 rounded-lg border border-border bg-bg p-3.5 text-sm">
            <div className="flex items-start justify-between gap-3">
              <span className="min-w-0 text-ink break-words">
                {validTickets} x {event.name}
              </span>
              <span className="shrink-0 text-muted">
                {formatPrice(event.price)}
                {!isFree ? ' each' : ''}
              </span>
            </div>

            <div className="flex items-center justify-between border-t border-border pt-2">
              <span className="font-semibold text-ink">Total</span>
              <span className="font-semibold text-ink">
                {formatPrice(totalAmount)}
              </span>
            </div>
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
 * Accessible modal dialog for selecting ticket quantity, confirming, and viewing booking confirmation.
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
