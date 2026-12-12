import { useId, useRef, useState } from 'react';
import { X } from 'lucide-react';
import { useDialogAccessibility } from '../../hooks/useDialogAccessibility';
import api from '../../services/api';
import Alert from '../common/Alert';
import Button from '../common/Button';
import Input from '../common/Input';

/**
 * Inner dialog content keyed by event so form state resets cleanly per event.
 */
function AddSeatsDialogContent({ event, onClose, onSuccess }) {
  const titleId = useId();
  const seatsInputRef = useRef(null);

  const currentSeats = Number(event.seatsAvailable) || 0;

  const [seatsInput, setSeatsInput] = useState('10');
  const [fieldError, setFieldError] = useState('');
  const [serverError, setServerError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useDialogAccessibility({
    isOpen: true,
    initialFocusRef: seatsInputRef,
    onClose,
    disabled: submitting,
  });

  const trimmed = seatsInput.trim();
  const isWholePositive = /^\d+$/.test(trimmed) && Number.parseInt(trimmed, 10) >= 1;
  const parsedSeats = isWholePositive ? Number.parseInt(trimmed, 10) : 0;
  const previewTotal = currentSeats + parsedSeats;

  const handleBackdropClick = (e) => {
    if (e.target === e.currentTarget && !submitting) {
      onClose();
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerError('');

    if (!isWholePositive) {
      setFieldError('Enter a whole number of at least 1.');
      return;
    }

    setFieldError('');
    setSubmitting(true);

    try {
      await api.post(`/events/${event._id}/add-seats`, { seats: parsedSeats });
      onSuccess(event, parsedSeats);
    } catch (err) {
      const message =
        err?.response?.data?.message || err?.message || 'Unable to add seats.';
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
        className="max-h-[90vh] w-full max-w-md overflow-y-auto rounded-xl border border-border bg-surface p-5 text-left shadow-xl sm:p-6"
      >
        <div className="flex items-start justify-between gap-3">
          <h2 id={titleId} className="text-lg font-medium leading-snug text-ink">
            Add seats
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

        <div className="mt-2 space-y-1 text-sm text-muted">
          <p className="font-medium text-ink break-words">{event.name}</p>
          <p>Current seats: {currentSeats}</p>
        </div>

        {serverError && (
          <Alert variant="error" className="mt-4">
            {serverError}
          </Alert>
        )}

        <form onSubmit={handleSubmit} noValidate className="mt-5 space-y-4">
          <Input
            ref={seatsInputRef}
            name="seats"
            type="number"
            min="1"
            step="1"
            inputMode="numeric"
            label="Seats to add"
            value={seatsInput}
            onChange={(e) => {
              setSeatsInput(e.target.value);
              if (fieldError) {
                setFieldError('');
              }
            }}
            error={fieldError}
            disabled={submitting}
            required
          />

          <p className="text-sm text-muted">
            New total:{' '}
            <span className="font-medium text-ink">
              {previewTotal} {previewTotal === 1 ? 'seat' : 'seats'}
            </span>
          </p>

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
              {submitting ? 'Adding...' : 'Add seats'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}

/**
 * Modal dialog for adding seats to an existing event.
 */
export function AddSeatsDialog({ event, onClose, onSuccess }) {
  if (!event) {
    return null;
  }

  return (
    <AddSeatsDialogContent
      key={event._id}
      event={event}
      onClose={onClose}
      onSuccess={onSuccess}
    />
  );
}

export default AddSeatsDialog;
