import Booking from '../models/Booking.js';
import Event from '../models/Event.js';
import ApiError from '../utils/ApiError.js';

export const bookTickets = async (userId, eventId, tickets) => {
  const event = await Event.findById(eventId);
  if (!event) {
    throw new ApiError(404, 'Event not found');
  }
  if (event.date <= new Date()) {
    throw new ApiError(400, 'This event has already started');
  }
  if (tickets > event.seatsAvailable) {
    throw new ApiError(400, `Only ${event.seatsAvailable} seats are available`);
  }

  // Reduce seats in one atomic step. If someone else took the seats
  // in the meantime, nothing is updated and we reject the request.
  const updatedEvent = await Event.findOneAndUpdate(
    { _id: eventId, seatsAvailable: { $gte: tickets } },
    { $inc: { seatsAvailable: -tickets } },
    { new: true }
  );
  if (!updatedEvent) {
    throw new ApiError(400, 'Not enough seats available');
  }

  try {
    return await Booking.create({
      user: userId,
      event: eventId,
      tickets,
      totalPrice: event.price * tickets,
    });
  } catch (error) {
    // Give the seats back if the booking could not be saved
    await Event.updateOne({ _id: eventId }, { $inc: { seatsAvailable: tickets } });
    throw error;
  }
};

export const getMyBookings = async (userId) => {
  return Booking.find({ user: userId }).populate('event').sort({ bookedAt: -1 });
};

export const cancelBooking = async (userId, bookingId) => {
  const booking = await Booking.findById(bookingId).populate('event');
  if (!booking) {
    throw new ApiError(404, 'Booking not found');
  }
  if (booking.user.toString() !== userId.toString()) {
    throw new ApiError(403, 'You can only cancel your own bookings');
  }
  if (booking.status === 'cancelled') {
    throw new ApiError(400, 'This booking is already cancelled');
  }
  // booking.event is null if the event was deleted
  if (booking.event && booking.event.date <= new Date()) {
    throw new ApiError(400, 'You cannot cancel after the event has started');
  }

  // Only one request can change the status from confirmed to cancelled
  const cancelled = await Booking.findOneAndUpdate(
    { _id: bookingId, status: 'confirmed' },
    { status: 'cancelled' },
    { new: true }
  );
  if (!cancelled) {
    throw new ApiError(400, 'This booking is already cancelled');
  }

  // Return the tickets to the event's available seats
  if (booking.event) {
    await Event.updateOne(
      { _id: booking.event._id },
      { $inc: { seatsAvailable: booking.tickets } }
    );
  }

  return cancelled;
};