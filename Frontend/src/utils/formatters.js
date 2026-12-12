/**
 * Supported event categories matching the backend schema.
 */
export const EVENT_CATEGORIES = ['concert', 'conference', 'sports', 'theatre'];

/**
 * Format an ISO date string into a readable date and time in the user's locale.
 * Example: "Sat, 25 Dec 2026, 6:00 PM"
 */
export function formatDateTime(isoString) {
  if (!isoString) {
    return '';
  }

  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) {
    return '';
  }

  return new Intl.DateTimeFormat(undefined, {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  }).format(date);
}

/**
 * Format an ISO date string into a readable date only in the user's locale.
 */
export function formatDate(isoString) {
  if (!isoString) {
    return '';
  }

  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) {
    return '';
  }

  return new Intl.DateTimeFormat(undefined, {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(date);
}

/**
 * Format an ISO date string into a readable time only in the user's locale.
 */
export function formatTime(isoString) {
  if (!isoString) {
    return '';
  }

  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) {
    return '';
  }

  return new Intl.DateTimeFormat(undefined, {
    hour: 'numeric',
    minute: '2-digit',
  }).format(date);
}

/**
 * Format a numeric price in Indian Rupees, or return "Free" when price is 0.
 */
export function formatPrice(amount) {
  const numericAmount = Number(amount);
  if (Number.isNaN(numericAmount)) {
    return '';
  }

  if (numericAmount === 0) {
    return 'Free';
  }

  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(numericAmount);
}

/**
 * Determine the booking status of an event based on its date and remaining seats.
 */
export function getEventStatus(event) {
  if (!event) {
    return 'started';
  }

  const eventTime = new Date(event.date).getTime();
  if (Number.isNaN(eventTime) || eventTime <= Date.now()) {
    return 'started';
  }

  if (Number(event.seatsAvailable) <= 0) {
    return 'sold-out';
  }

  return 'available';
}

/**
 * Return plain seat availability copy and subtle text styling for event summaries.
 */
export function getSeatSummary(event, status = getEventStatus(event)) {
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

  const seats = Number(event?.seatsAvailable) || 0;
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
 * Convert an ISO date string to the local "YYYY-MM-DDTHH:mm" format required by datetime-local inputs.
 */
export function toDateTimeLocalValue(isoString) {
  if (!isoString) {
    return '';
  }

  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) {
    return '';
  }

  const pad = (value) => String(value).padStart(2, '0');
  const year = date.getFullYear();
  const month = pad(date.getMonth() + 1);
  const day = pad(date.getDate());
  const hours = pad(date.getHours());
  const minutes = pad(date.getMinutes());

  return `${year}-${month}-${day}T${hours}:${minutes}`;
}

/**
 * Capitalize the first character of a label such as an event category.
 */
export function capitalizeLabel(value) {
  if (!value || typeof value !== 'string') {
    return '';
  }
  return value.charAt(0).toUpperCase() + value.slice(1);
}
