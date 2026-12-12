import { Link } from 'react-router-dom';
import {
  formatDate,
  formatDateTime,
  formatPrice,
  getEventStatus,
} from '../../utils/formatters';
import Button from '../common/Button';
import BookingStatus from './BookingStatus';

/**
 * Card displaying a single booking with event info, price, status, and conditional cancel action.
 */
export function BookingCard({ booking, onRequestCancel }) {
  const { event, tickets, totalPrice, status, bookedAt } = booking;

  const canCancel =
    status === 'confirmed' &&
    Boolean(event) &&
    getEventStatus(event) !== 'started';

  const ticketLabel = `${tickets} ${Number(tickets) === 1 ? 'ticket' : 'tickets'}`;

  return (
    <article className="min-w-0 rounded-lg border border-border bg-surface p-5 text-left">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0 space-y-1.5">
          <div className="flex flex-wrap items-center gap-3">
            <BookingStatus status={status} />
            <span className="text-xs text-muted">
              Booked on {formatDate(bookedAt)}
            </span>
          </div>

          {event ? (
            <>
              <h2 className="text-lg font-medium leading-snug text-ink break-words">
                <Link
                  to={`/events/${event._id}`}
                  className="hover:text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 rounded"
                >
                  {event.name}
                </Link>
              </h2>
              <p className="text-sm text-muted break-words">{event.venue}</p>
              <p className="text-sm text-muted">{formatDateTime(event.date)}</p>
            </>
          ) : (
            <p className="text-base font-medium text-muted">
              This event is no longer available
            </p>
          )}
        </div>

        <div className="flex flex-row items-center justify-between gap-4 border-t border-border pt-4 sm:flex-col sm:items-end sm:border-t-0 sm:pt-0">
          <div className="sm:text-right">
            <p className="text-base font-semibold text-ink">
              {formatPrice(totalPrice)}
            </p>
            <p className="mt-0.5 text-xs text-muted">{ticketLabel}</p>
          </div>

          {canCancel && (
            <Button
              variant="danger-secondary"
              size="sm"
              onClick={() => onRequestCancel(booking)}
            >
              Cancel booking
            </Button>
          )}
        </div>
      </div>
    </article>
  );
}

export default BookingCard;
