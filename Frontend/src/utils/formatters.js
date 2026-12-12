/**
 * Supported event categories matching the backend schema.
 */
export const EVENT_CATEGORIES = ['concert', 'conference', 'sports', 'theatre'];

const CATEGORY_STYLE_MAP = {
  concert: 'bg-cat-concert-bg text-cat-concert-text',
  conference: 'bg-cat-conference-bg text-cat-conference-text',
  sports: 'bg-cat-sports-bg text-cat-sports-text',
  theatre: 'bg-cat-theatre-bg text-cat-theatre-text',
};

/**
 * Return consistent soft-tinted pill classes for an event category.
 */
export function getCategoryStyle(category) {
  const key = typeof category === 'string' ? category.toLowerCase() : '';
  return CATEGORY_STYLE_MAP[key] || 'bg-status-cancelled-bg text-status-cancelled-text';
}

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
 * Extract short uppercase month and day number for DateBlock display.
 */
export function getDateBlockParts(isoString) {
  if (!isoString) {
    return { month: 'N/A', day: '--' };
  }

  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) {
    return { month: 'N/A', day: '--' };
  }

  const month = new Intl.DateTimeFormat(undefined, { month: 'short' })
    .format(date)
    .toUpperCase();
  const day = String(date.getDate());

  return { month, day };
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
 * Return plain seat availability copy and soft pill styling for event cards and panels.
 */
export function getSeatSummary(event, status = getEventStatus(event)) {
  if (status === 'started') {
    return {
      label: 'Event started',
      pillClass: 'bg-status-cancelled-bg text-status-cancelled-text',
      textClass: 'text-status-cancelled-text',
    };
  }

  if (status === 'sold-out') {
    return {
      label: 'Sold out',
      pillClass: 'bg-danger-bg text-danger',
      textClass: 'text-danger font-medium',
    };
  }

  const seats = Number(event?.seatsAvailable) || 0;
  if (seats <= 5) {
    return {
      label: `Only ${seats} left`,
      pillClass: 'bg-warning-bg text-warning',
      textClass: 'text-warning font-medium',
    };
  }

  return {
    label: `${seats} seats left`,
    pillClass: 'bg-table-head text-muted',
    textClass: 'text-muted',
  };
}

/**
 * Format the last 8 characters of a MongoDB ID in uppercase for booking references.
 */
export function formatBookingRef(id) {
  if (!id) {
    return '';
  }
  return String(id).slice(-8).toUpperCase();
}

/**
 * Convert an ISO date string to local "YYYY-MM-DDTHH:mm" format for datetime-local inputs.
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
