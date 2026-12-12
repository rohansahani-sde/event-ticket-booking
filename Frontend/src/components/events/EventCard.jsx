import { Link } from 'react-router-dom';
import {
  capitalizeLabel,
  formatDateTime,
  formatPrice,
  getEventStatus,
} from '../../utils/formatters';
import Button from '../common/Button';

/**
 * Return plain seat availability copy and subtle text color styling.
 */
function getSeatSummary(event, status) {
  if (status === 'started') {
    return {
      label: 'Event started',
      toneClass: 'text-neutral-status',
    };
  }

  if (status === 'sold-out') {
    return {
      label: 'Sold out',
      toneClass: 'text-neutral-status',
    };
  }

  const seats = Number(event.seatsAvailable);
  if (seats <= 5) {
    return {
      label: `Only ${seats} ${seats === 1 ? 'seat' : 'seats'} left`,
      toneClass: 'text-accent font-medium',
    };
  }

  return {
    label: `${seats} seats left`,
    toneClass: 'text-muted',
  };
}

/**
 * Displays a single event summary card with link to details and a Book action.
 */
export function EventCard({ event, onBook }) {
  const status = getEventStatus(event);
  const isBookable = status === 'available';
  const seatSummary = getSeatSummary(event, status);

  return (
    <article className="flex flex-col justify-between rounded-lg border border-border bg-surface p-5 text-left">
      <div>
        <p className="text-xs font-medium text-muted">
          {capitalizeLabel(event.category)}
        </p>

        <h2 className="mt-1.5 text-lg font-medium leading-snug text-ink">
          <Link
            to={`/events/${event._id}`}
            className="hover:text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 rounded"
          >
            {event.name}
          </Link>
        </h2>

        <dl className="mt-3 space-y-1 text-sm text-muted">
          <div>
            <dt className="sr-only">Venue</dt>
            <dd>{event.venue}</dd>
          </div>
          <div>
            <dt className="sr-only">Date and time</dt>
            <dd>{formatDateTime(event.date)}</dd>
          </div>
        </dl>
      </div>

      <div className="mt-5 flex items-end justify-between gap-3 border-t border-border pt-4">
        <div>
          <p className="text-base font-semibold text-ink">
            {formatPrice(event.price)}
          </p>
          <p className={`mt-0.5 text-xs ${seatSummary.toneClass}`}>
            {seatSummary.label}
          </p>
        </div>

        <Button
          variant="primary"
          disabled={!isBookable}
          onClick={() => onBook(event)}
        >
          Book
        </Button>
      </div>
    </article>
  );
}

export default EventCard;
