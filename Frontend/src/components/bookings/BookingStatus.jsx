/**
 * Subtle text status label for a booking ("confirmed" or "cancelled").
 */
export function BookingStatus({ status }) {
  const isConfirmed = status === 'confirmed';

  return (
    <span
      className={`text-xs font-medium ${
        isConfirmed ? 'text-success' : 'text-neutral-status'
      }`}
    >
      {isConfirmed ? 'Confirmed' : 'Cancelled'}
    </span>
  );
}

export default BookingStatus;
