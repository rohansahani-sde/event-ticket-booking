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
 * Capitalize the first character of a label such as an event category.
 */
export function capitalizeLabel(value) {
  if (!value || typeof value !== 'string') {
    return '';
  }
  return value.charAt(0).toUpperCase() + value.slice(1);
}
