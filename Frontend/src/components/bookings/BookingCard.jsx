import { Link } from 'react-router-dom';
import { Clock, MapPin } from 'lucide-react';
import {
  formatBookingRef,
  formatPrice,
  formatTime,
  getEventStatus,
} from '../../utils/formatters';
import Button from '../common/Button';
import DateBlock from '../common/DateBlock';
import BookingStatus from './BookingStatus';

/**
 * Ticket-styled booking card with navy DateBlock, dashed divider, status pill, and conditional cancel action.
 */
export function BookingCard({ booking, onRequestCancel }) {
  const { _id, event, tickets, totalPrice, status } = booking;
  const isCancelled = status === 'cancelled';

  const canCancel =
    status === 'confirmed' &&
    Boolean(event) &&
    getEventStatus(event) !== 'started';

  const ticketLabel = `${tickets} ${Number(tickets) === 1 ? 'ticket' : 'tickets'}`;
  const bookingRef = formatBookingRef(_id);

  return (
    <article
      className={`min-w-0 rounded-lg border border-border p-5 text-left shadow-sm ${
        isCancelled ? 'bg-table-hover text-muted' : 'bg-surface'
      }`}
    >
      <div className="flex items-start gap-4">
        <DateBlock date={event?.date} muted={isCancelled || !event} />

        <div className="min-w-0 flex-1">
          {event ? (
            <>
              <h2
                className={`text-base font-semibold leading-snug break-words ${
                  isCancelled ? 'text-muted' : 'text-ink'
                }`}
              >
                <Link
                  to={`/events/${event._id}`}
                  className={`rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 ${
                    isCancelled ? 'hover:text-ink' : 'hover:text-accent'
                  }`}
                >
                  {event.name}
                </Link>
              </h2>

              <div className="mt-2 space-y-1 text-sm text-muted">
                <p className="flex items-start gap-1.5">
                  <MapPin
                    size={16}
                    strokeWidth={1.75}
                    className="mt-0.5 shrink-0 text-muted"
                    aria-hidden="true"
                  />
                  <span className="min-w-0 break-words">{event.venue}</span>
                </p>
                <p className="flex items-center gap-1.5">
                  <Clock
                    size={16}
                    strokeWidth={1.75}
                    className="shrink-0 text-muted"
                    aria-hidden="true"
                  />
                  <span>{formatTime(event.date)}</span>
                </p>
              </div>
            </>
          ) : (
            <p className="text-base font-medium text-muted">
              This event is no longer available
            </p>
          )}
        </div>
      </div>

      {/* Dashed ticket stub divider */}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-dashed border-border pt-4">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-sm">
          {bookingRef && (
            <span className="font-mono text-xs text-muted">
              Ref #{bookingRef}
            </span>
          )}
          <span className={isCancelled ? 'text-muted' : 'text-ink'}>
            {ticketLabel}
          </span>
          <span className={`font-semibold ${isCancelled ? 'text-muted' : 'text-ink'}`}>
            {formatPrice(totalPrice)}
          </span>
          <BookingStatus status={status} />
        </div>

        {canCancel && (
          <Button
            variant="danger"
            size="sm"
            onClick={() => onRequestCancel(booking)}
          >
            Cancel booking
          </Button>
        )}
      </div>
    </article>
  );
}

export default BookingCard;
