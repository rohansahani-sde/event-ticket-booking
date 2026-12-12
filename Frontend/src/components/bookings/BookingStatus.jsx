/**
 * Soft status pill for a booking ("confirmed" or "cancelled").
 */
export function BookingStatus({ status }) {
  const isConfirmed = status === 'confirmed';

  return (
    <span
      className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-medium ${
        isConfirmed
          ? 'bg-success-bg text-success'
          : 'bg-status-cancelled-bg text-status-cancelled-text'
      }`}
    >
      {isConfirmed ? 'Confirmed' : 'Cancelled'}
    </span>
  );
}

export default BookingStatus;
