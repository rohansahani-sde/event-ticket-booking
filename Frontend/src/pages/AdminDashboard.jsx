import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Pencil, Plus, Ticket, Trash2 } from 'lucide-react';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { useEvents } from '../hooks/useEvents';
import api from '../services/api';
import {
  capitalizeLabel,
  formatDateTime,
  formatPrice,
  getCategoryStyle,
} from '../utils/formatters';
import Alert from '../components/common/Alert';
import Button from '../components/common/Button';
import ConfirmDialog from '../components/common/ConfirmDialog';
import Input from '../components/common/Input';
import AddSeatsDialog from '../components/events/AddSeatsDialog';
import EventFormDialog from '../components/events/EventFormDialog';

/**
 * Loading skeleton matching the admin table and mobile card views.
 */
function AdminEventsSkeleton() {
  return (
    <div aria-label="Loading events">
      {/* Desktop skeleton */}
      <div className="hidden rounded-lg border border-border bg-surface shadow-sm md:block animate-pulse">
        <div className="h-10 border-b border-border bg-table-head" />
        <div className="space-y-3 p-4">
          {Array.from({ length: 5 }).map((_, index) => (
            <div
              key={index}
              className="grid grid-cols-6 gap-4 border-b border-border py-3 last:border-b-0"
            >
              <div className="h-4 rounded bg-skeleton" />
              <div className="h-4 rounded bg-skeleton" />
              <div className="h-4 rounded bg-skeleton" />
              <div className="h-4 rounded bg-skeleton" />
              <div className="h-4 rounded bg-skeleton" />
              <div className="h-4 rounded bg-skeleton" />
            </div>
          ))}
        </div>
      </div>

      {/* Mobile skeleton */}
      <div className="space-y-3 md:hidden animate-pulse">
        {Array.from({ length: 3 }).map((_, index) => (
          <div
            key={index}
            className="rounded-lg border border-border bg-surface p-4 shadow-sm space-y-2.5"
          >
            <div className="h-5 w-20 rounded-full bg-skeleton" />
            <div className="h-5 w-48 rounded bg-skeleton" />
            <div className="h-4 w-36 rounded bg-skeleton" />
            <div className="h-4 w-32 rounded bg-skeleton" />
          </div>
        ))}
      </div>
    </div>
  );
}

/**
 * Render seat count or sold-out state using soft semantic pills.
 */
function renderSeatsPill(seatsAvailable) {
  const count = Number(seatsAvailable) || 0;

  if (count === 0) {
    return (
      <span className="inline-block rounded-full bg-danger-bg px-2.5 py-0.5 text-xs font-medium text-danger">
        Sold out
      </span>
    );
  }

  if (count <= 5) {
    return (
      <span className="inline-block rounded-full bg-warning-bg px-2.5 py-0.5 text-xs font-medium text-warning">
        {count}
      </span>
    );
  }

  return <span className="text-sm text-ink">{count}</span>;
}

/**
 * Admin dashboard for creating, editing, adding seats to, and deleting upcoming events.
 */
export function AdminDashboard() {
  useDocumentTitle('Manage events');
  const { events, loading, error, fetchEvents } = useEvents('/events');

  const [searchQuery, setSearchQuery] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  const [formOpen, setFormOpen] = useState(false);
  const [editingEvent, setEditingEvent] = useState(null);
  const [addSeatsEvent, setAddSeatsEvent] = useState(null);

  const [eventToDelete, setEventToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState('');

  useEffect(() => {
    fetchEvents();
  }, [fetchEvents]);

  const totalAvailableSeats = useMemo(
    () =>
      events.reduce(
        (sum, item) => sum + (Number(item.seatsAvailable) || 0),
        0
      ),
    [events]
  );

  const filteredEvents = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    if (!query) {
      return events;
    }
    return events.filter((event) =>
      event.name?.toLowerCase().includes(query)
    );
  }, [events, searchQuery]);

  const handleOpenCreate = () => {
    setEditingEvent(null);
    setFormOpen(true);
  };

  const handleOpenEdit = (event) => {
    setEditingEvent(event);
    setFormOpen(true);
  };

  const handleCloseForm = () => {
    setFormOpen(false);
    setEditingEvent(null);
  };

  const handleFormSuccess = (action) => {
    setFormOpen(false);
    setEditingEvent(null);
    setSuccessMessage(action === 'updated' ? 'Event updated' : 'Event created');
    fetchEvents();
  };

  const handleAddSeatsSuccess = (targetEvent, seatsAdded) => {
    setAddSeatsEvent(null);
    const unit = seatsAdded === 1 ? 'seat' : 'seats';
    setSuccessMessage(`Added ${seatsAdded} ${unit} to ${targetEvent.name}`);
    fetchEvents();
  };

  const handleOpenDelete = (event) => {
    setDeleteError('');
    setEventToDelete(event);
  };

  const handleCloseDelete = () => {
    if (deleting) {
      return;
    }
    setDeleteError('');
    setEventToDelete(null);
  };

  const handleConfirmDelete = async () => {
    if (!eventToDelete) {
      return;
    }

    setDeleting(true);
    setDeleteError('');

    try {
      await api.delete(`/events/${eventToDelete._id}`);
      setEventToDelete(null);
      setSuccessMessage('Event deleted');
      fetchEvents();
    } catch (err) {
      const message =
        err?.response?.data?.message || err?.message || 'Unable to delete event.';
      setDeleteError(message);
    } finally {
      setDeleting(false);
    }
  };

  const summaryText = `${events.length} ${
    events.length === 1 ? 'event' : 'events'
  }, ${totalAvailableSeats} ${
    totalAvailableSeats === 1 ? 'seat' : 'seats'
  } available in total`;

  const actionLinkClass =
    'inline-flex min-h-10 items-center gap-1 rounded px-2 text-xs font-medium text-ink transition-colors hover:text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent cursor-pointer whitespace-nowrap';

  const deleteLinkClass =
    'inline-flex min-h-10 items-center gap-1 rounded px-2 text-xs font-medium text-danger transition-colors hover:text-danger-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-danger cursor-pointer whitespace-nowrap';

  return (
    <div>
      {/* Shorter dark header band */}
      <section className="border-b border-ink-800 bg-gradient-to-b from-ink-900 to-ink-800 text-white">
        <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-7 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div className="text-left">
            <h1 className="text-2xl font-semibold leading-tight tracking-tight text-white">
              Manage events
            </h1>
            <p className="mt-1 text-sm text-on-dark-muted">
              {loading ? 'Loading events...' : summaryText}
            </p>
          </div>

          <Button
            variant="primary"
            onClick={handleOpenCreate}
            className="w-fit gap-1.5"
          >
            <Plus size={16} strokeWidth={1.75} aria-hidden="true" />
            <span>Add event</span>
          </Button>
        </div>
      </section>

      <div className="mx-auto max-w-6xl space-y-6 px-4 py-8 sm:px-6">
        {successMessage && (
          <Alert variant="success" onDismiss={() => setSuccessMessage('')}>
            {successMessage}
          </Alert>
        )}

        {/* Client-side name search */}
        {!loading && !error && events.length > 0 && (
          <div className="max-w-sm">
            <Input
              id="admin-event-search"
              name="search"
              label="Search events"
              placeholder="Filter by event name"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        )}

        {loading && <AdminEventsSkeleton />}

        {!loading && error && (
          <div className="rounded-lg border border-border bg-surface p-6 text-left shadow-sm">
            <Alert variant="error">{error}</Alert>
            <div className="mt-4">
              <Button variant="secondary" onClick={() => fetchEvents()}>
                Retry
              </Button>
            </div>
          </div>
        )}

        {!loading && !error && events.length === 0 && (
          <div className="flex flex-col items-center justify-center rounded-lg border border-border bg-surface px-6 py-12 text-center shadow-sm">
            <Ticket size={18} strokeWidth={1.75} className="text-icon-muted" aria-hidden="true" />
            <p className="mt-3 text-sm text-muted">No upcoming events yet.</p>
            <div className="mt-5">
              <Button
                variant="primary"
                onClick={handleOpenCreate}
                className="gap-1.5"
              >
                <Plus size={16} strokeWidth={1.75} aria-hidden="true" />
                <span>Add event</span>
              </Button>
            </div>
          </div>
        )}

        {!loading && !error && events.length > 0 && filteredEvents.length === 0 && (
          <div className="flex flex-col items-center justify-center rounded-lg border border-border bg-surface px-6 py-12 text-center shadow-sm">
            <Ticket size={18} strokeWidth={1.75} className="text-icon-muted" aria-hidden="true" />
            <p className="mt-3 text-sm text-muted">No events match your search.</p>
            <div className="mt-5">
              <Button variant="secondary" onClick={() => setSearchQuery('')}>
                Clear search
              </Button>
            </div>
          </div>
        )}

        {!loading && !error && filteredEvents.length > 0 && (
          <div className="space-y-3">
            <p className="text-left text-xs text-muted">{summaryText}</p>

            {/* Desktop table view */}
            <div className="hidden overflow-x-auto rounded-lg border border-border bg-surface shadow-sm md:block">
              <table className="w-full border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-border bg-table-head text-xs font-medium text-muted">
                    <th className="px-4 py-3 text-left font-medium">Code</th>
                    <th className="px-4 py-3 text-left font-medium">Name</th>
                    <th className="px-4 py-3 text-left font-medium">Venue</th>
                    <th className="px-4 py-3 text-left font-medium">Category</th>
                    <th className="px-4 py-3 text-left font-medium">Date</th>
                    <th className="px-4 py-3 text-left font-medium">Price</th>
                    <th className="px-4 py-3 text-left font-medium">Seats</th>
                    <th className="px-4 py-3 text-right font-medium">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {filteredEvents.map((event) => (
                    <tr
                      key={event._id}
                      className="align-middle transition-colors hover:bg-table-hover"
                    >
                      <td className="px-4 py-3.5 text-left font-mono text-xs font-medium text-muted whitespace-nowrap">
                        {event.eventCode}
                      </td>
                      <td className="px-4 py-3.5 text-left font-medium text-ink">
                        <Link
                          to={`/events/${event._id}`}
                          className="hover:text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded"
                        >
                          {event.name}
                        </Link>
                      </td>
                      <td className="px-4 py-3.5 text-left text-muted">{event.venue}</td>
                      <td className="px-4 py-3.5 text-left whitespace-nowrap">
                        <span
                          className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-medium ${getCategoryStyle(
                            event.category
                          )}`}
                        >
                          {capitalizeLabel(event.category)}
                        </span>
                      </td>
                      <td className="px-4 py-3.5 text-left text-muted whitespace-nowrap">
                        {formatDateTime(event.date)}
                      </td>
                      <td className="px-4 py-3.5 text-left font-medium text-ink whitespace-nowrap">
                        {formatPrice(event.price)}
                      </td>
                      <td className="px-4 py-3.5 text-left whitespace-nowrap">
                        {renderSeatsPill(event.seatsAvailable)}
                      </td>
                      <td className="px-4 py-3.5 text-right">
                        <div className="flex items-center justify-end gap-1">
                          <button
                            type="button"
                            onClick={() => handleOpenEdit(event)}
                            className={actionLinkClass}
                          >
                            <Pencil size={16} strokeWidth={1.75} aria-hidden="true" />
                            <span>Edit</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => setAddSeatsEvent(event)}
                            className={actionLinkClass}
                          >
                            <Plus size={16} strokeWidth={1.75} aria-hidden="true" />
                            <span>Add seats</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleOpenDelete(event)}
                            className={deleteLinkClass}
                          >
                            <Trash2 size={16} strokeWidth={1.75} aria-hidden="true" />
                            <span>Delete</span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile stacked cards */}
            <div className="space-y-3 md:hidden">
              {filteredEvents.map((event) => (
                <article
                  key={event._id}
                  className="rounded-lg border border-border bg-surface p-4 text-left shadow-sm"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs text-muted">
                      {event.eventCode}
                    </span>
                    <span
                      className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-medium ${getCategoryStyle(
                        event.category
                      )}`}
                    >
                      {capitalizeLabel(event.category)}
                    </span>
                  </div>

                  <h2 className="mt-2 text-base font-medium leading-snug text-ink break-words">
                    <Link
                      to={`/events/${event._id}`}
                      className="hover:text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded"
                    >
                      {event.name}
                    </Link>
                  </h2>

                  <div className="mt-2 space-y-1 text-sm text-muted">
                    <p className="break-words">{event.venue}</p>
                    <p>{formatDateTime(event.date)}</p>
                  </div>

                  <div className="mt-3 flex items-center justify-between gap-2 border-t border-border pt-3 text-sm">
                    <span className="font-semibold text-ink">
                      {formatPrice(event.price)}
                    </span>
                    <div className="flex items-center gap-1.5 text-xs">
                      {renderSeatsPill(event.seatsAvailable)}
                      {Number(event.seatsAvailable) > 0 && (
                        <span className="text-muted">
                          {Number(event.seatsAvailable) === 1 ? 'seat' : 'seats'}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-border pt-3">
                    <button
                      type="button"
                      onClick={() => handleOpenEdit(event)}
                      className={actionLinkClass}
                    >
                      <Pencil size={16} strokeWidth={1.75} aria-hidden="true" />
                      <span>Edit</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setAddSeatsEvent(event)}
                      className={actionLinkClass}
                    >
                      <Plus size={16} strokeWidth={1.75} aria-hidden="true" />
                      <span>Add seats</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleOpenDelete(event)}
                      className={deleteLinkClass}
                    >
                      <Trash2 size={16} strokeWidth={1.75} aria-hidden="true" />
                      <span>Delete</span>
                    </button>
                  </div>
                </article>
              ))}
            </div>
          </div>
        )}
      </div>

      <EventFormDialog
        open={formOpen}
        event={editingEvent}
        onClose={handleCloseForm}
        onSuccess={handleFormSuccess}
      />

      <AddSeatsDialog
        event={addSeatsEvent}
        onClose={() => setAddSeatsEvent(null)}
        onSuccess={handleAddSeatsSuccess}
      />

      <ConfirmDialog
        open={Boolean(eventToDelete)}
        title="Delete event"
        message={
          eventToDelete
            ? `Delete ${eventToDelete.name}? This cannot be undone.`
            : ''
        }
        confirmLabel="Delete"
        cancelLabel="Cancel"
        loadingLabel="Deleting..."
        confirmVariant="danger"
        loading={deleting}
        error={deleteError}
        onConfirm={handleConfirmDelete}
        onCancel={handleCloseDelete}
      />
    </div>
  );
}

export default AdminDashboard;
