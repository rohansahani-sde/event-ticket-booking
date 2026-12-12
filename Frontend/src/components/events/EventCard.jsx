import { Link } from 'react-router-dom';
import { Clock, MapPin } from 'lucide-react';
import {
  capitalizeLabel,
  formatPrice,
  formatTime,
  getCategoryStyle,
  getEventStatus,
  getSeatSummary,
} from '../../utils/formatters';
import Button from '../common/Button';
import DateBlock from '../common/DateBlock';

/**
 * Displays an event card with navy DateBlock, category pill, venue/time metadata, stretched link, and Book action.
 */
export function EventCard({ event, onBook }) {
  const status = getEventStatus(event);
  const isBookable = status === 'available';
  const seatSummary = getSeatSummary(event, status);
  const isFree = Number(event.price) === 0;

  return (
    <article className="relative min-w-0 flex flex-col justify-between rounded-lg border border-border bg-surface p-5 text-left shadow-sm transition-[border-color,box-shadow] hover:border-icon-muted hover:shadow-md">
      <div className="flex items-start gap-4">
        <DateBlock date={event.date} muted={status === 'started'} />

        <div className="min-w-0 flex-1">
          <span
            className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-medium ${getCategoryStyle(
              event.category
            )}`}
          >
            {capitalizeLabel(event.category)}
          </span>

          <h2 className="mt-2 text-base font-semibold leading-snug text-ink break-words">
            <Link
              to={`/events/${event._id}`}
              className="rounded after:absolute after:inset-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2"
            >
              {event.name}
            </Link>
          </h2>

          <div className="mt-2.5 space-y-1 text-sm text-muted">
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
        </div>
      </div>

      <div className="mt-4 flex items-end justify-between gap-3 border-t border-border pt-4">
        <div className="min-w-0">
          <div className="flex flex-wrap items-baseline gap-1.5">
            <span className="text-base font-semibold text-ink">
              {formatPrice(event.price)}
            </span>
            {!isFree && <span className="text-xs text-muted">per ticket</span>}
          </div>
          <span
            className={`mt-1.5 inline-block rounded-full px-2.5 py-0.5 text-xs font-medium ${seatSummary.pillClass}`}
          >
            {seatSummary.label}
          </span>
        </div>

        <Button
          variant="primary"
          disabled={!isBookable}
          onClick={() => onBook(event)}
          className="relative z-10 shrink-0"
        >
          Book
        </Button>
      </div>
    </article>
  );
}

export default EventCard;
