import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { X } from 'lucide-react';
import { useEvents } from '../hooks/useEvents';
import api from '../services/api';
import {
  capitalizeLabel,
  formatDateTime,
  formatPrice,
} from '../utils/formatters';
import Alert from '../components/common/Alert';
import Button from '../components/common/Button';
import ConfirmDialog from '../components/common/ConfirmDialog';
import Input from '../components/common/Input';
import AddSeatsDialog from '../components/events/AddSeatsDialog';
import EventFormDialog from '../components/events/EventFormDialog';

/**
 * Loading skeleton matching the desktop table and mobile card views.
 */
function AdminEventsSkeleton() {
  return (
    <div aria-label="Loading events">
      {/* Desktop skeleton */}
      <div className="hidden rounded-lg border border-border bg-surface p-4 md:block animate-pulse">
        <div className="space-y-3">
          {Array.from({ length: 5 }).map((_, index) => (
            <div
              key={index}
              className="grid grid-cols-6 gap-4 border-b border-border py-3 last:border-b-0"
            >
              <div className="h-4 rounded bg-neutral-bg" />
              <div className="h-4 rounded bg-neutral-bg" />
              <div className="h-4 rounded bg-neutral-bg" />
              <div className="h-4 rounded bg-neutral-bg" />
              <div className="h-4 rounded bg-neutral-bg" />
              <div className="h-4 rounded bg-neutral-bg" />
            </div>
          ))}
        </div>
      </div>

      {/* Mobile skeleton */}
      <div className="space-y-3 md:hidden animate-pulse">
        {Array.from({ length: 3 }).map((_, index) => (
          <div
            key={index}
            className="rounded-lg border border-border bg-surface p-4 space-y-2.5"
          >
            <div className="h-3 w-20 rounded bg-neutral-bg" />
            <div className="h-5 w-48 rounded bg-neutral-bg" />
            <div className="h-4 w-36 rounded bg-neutral-bg" />
            <div className="h-4 w-32 rounded bg-neutral-bg" />
          </div>
        ))}
      </div>
    </div>
  );
}

/**
 * Admin dashboard for creating, editing, adding seats to, and deleting upcoming events.
 */
export function AdminDashboard() {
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

  const countLabel = loading
    ? 'Loading events...'
    : `${events.length} ${events.length === 1 ? 'event' : 'events'}`;

  const actionLinkClass =
    'rounded px-1.5 py-1 text-xs font-medium text-ink transition-colors hover:text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent cursor-pointer whitespace-nowrap';

  const deleteLinkClass =
    'rounded px-1.5 py-1 text-xs font-medium text-danger transition-colors hover:text-danger-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-danger cursor-pointer whitespace-nowrap';

  return (
    <div className="space-y-6">
      {/* Page header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="text-left">
          <h1 className="text-2xl font-semibold leading-tight tracking-tight text-ink">
            Manage events
          </h1>
          <p className="mt-1 text-sm text-muted">{countLabel}</p>
        </div>

        <Button variant="primary" onClick={handleOpenCreate}>
          Add event
        </Button>
      </div>

      {successMessage && (
        <Alert variant="success">
          <div className="flex w-full items-center justify-between gap-4">
            <span>{successMessage}</span>
            <button
              type="button"
              onClick={() => setSuccessMessage('')}
              aria-label="Dismiss message"
              className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded text-success hover:bg-success-border/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent cursor-pointer"
            >
              <X size={18} strokeWidth={1.75} aria-hidden="true" />
            </button>
          </div>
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
        <div className="rounded-lg border border-border bg-surface p-6 text-left">
          <Alert variant="error">{error}</Alert>
          <div className="mt-4">
            <Button variant="secondary" onClick={() => fetchEvents()}>
              Retry
            </Button>
          </div>
        </div>
      )}

      {!loading && !error && events.length === 0 && (
        <div className="rounded-lg border border-border bg-surface p-6 text-left">
          <p className="text-sm text-muted">No upcoming events yet.</p>
          <div className="mt-4">
            <Button variant="primary" onClick={handleOpenCreate}>
              Add event
            </Button>
          </div>
        </div>
      )}

      {!loading && !error && events.length > 0 && filteredEvents.length === 0 && (
        <div className="rounded-lg border border-border bg-surface p-6 text-left">
          <p className="text-sm text-muted">No events match your search.</p>
          <div className="mt-4">
            <Button variant="secondary" onClick={() => setSearchQuery('')}>
              Clear search
            </Button>
          </div>
        </div>
      )}

      {!loading && !error && filteredEvents.length > 0 && (
        <>
          {/* Desktop table view */}
          <div className="hidden overflow-x-auto rounded-lg border border-border bg-surface md:block">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-border text-xs font-medium text-muted">
                  <th className="px-4 py-3 font-medium">Code</th>
                  <th className="px-4 py-3 font-medium">Name</th>
                  <th className="px-4 py-3 font-medium">Venue</th>
                  <th className="px-4 py-3 font-medium">Category</th>
                  <th className="px-4 py-3 font-medium">Date</th>
                  <th className="px-4 py-3 font-medium">Price</th>
                  <th className="px-4 py-3 font-medium">Seats</th>
                  <th className="px-4 py-3 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {filteredEvents.map((event) => (
                  <tr key={event._id} className="align-middle">
                    <td className="px-4 py-3.5 text-xs font-medium text-muted whitespace-nowrap">
                      {event.eventCode}
                    </td>
                    <td className="px-4 py-3.5 font-medium text-ink">
                      <Link
                        to={`/events/${event._id}`}
                        className="hover:text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded"
                      >
                        {event.name}
                      </Link>
                    </td>
                    <td className="px-4 py-3.5 text-muted">{event.venue}</td>
                    <td className="px-4 py-3.5 text-muted whitespace-nowrap">
                      {capitalizeLabel(event.category)}
                    </td>
                    <td className="px-4 py-3.5 text-muted whitespace-nowrap">
                      {formatDateTime(event.date)}
                    </td>
                    <td className="px-4 py-3.5 font-medium text-ink whitespace-nowrap">
                      {formatPrice(event.price)}
                    </td>
                    <td className="px-4 py-3.5 text-ink whitespace-nowrap">
                      {event.seatsAvailable}
                    </td>
                    <td className="px-4 py-3.5 text-right">
                      <div className="inline-flex items-center justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => handleOpenEdit(event)}
                          className={actionLinkClass}
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => setAddSeatsEvent(event)}
                          className={actionLinkClass}
                        >
                          Add seats
                        </button>
                        <button
                          type="button"
                          onClick={() => handleOpenDelete(event)}
                          className={deleteLinkClass}
                        >
                          Delete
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
                className="rounded-lg border border-border bg-surface p-4 text-left"
              >
                <div className="flex items-center justify-between gap-2 text-xs text-muted">
                  <span>{event.eventCode}</span>
                  <span>{capitalizeLabel(event.category)}</span>
                </div>

                <h2 className="mt-1.5 text-base font-medium leading-snug text-ink">
                  <Link
                    to={`/events/${event._id}`}
                    className="hover:text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded"
                  >
                    {event.name}
                  </Link>
                </h2>

                <div className="mt-2 space-y-1 text-sm text-muted">
                  <p>{event.venue}</p>
                  <p>{formatDateTime(event.date)}</p>
                </div>

                <div className="mt-3 flex items-center justify-between gap-2 border-t border-border pt-3 text-sm">
                  <span className="font-semibold text-ink">
                    {formatPrice(event.price)}
                  </span>
                  <span className="text-xs text-muted">
                    {event.seatsAvailable}{' '}
                    {Number(event.seatsAvailable) === 1 ? 'seat' : 'seats'}
                  </span>
                </div>

                <div className="mt-3 flex flex-wrap items-center gap-3 border-t border-border pt-3">
                  <button
                    type="button"
                    onClick={() => handleOpenEdit(event)}
                    className={actionLinkClass}
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => setAddSeatsEvent(event)}
                    className={actionLinkClass}
                  >
                    Add seats
                  </button>
                  <button
                    type="button"
                    onClick={() => handleOpenDelete(event)}
                    className={deleteLinkClass}
                  >
                    Delete
                  </button>
                </div>
              </article>
            ))}
          </div>
        </>
      )}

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
