import * as bookingService from '../services/booking.service.js';
import { validateBooking } from '../validators/booking.validator.js';

export const bookEvent = async (req, res) => {
  validateBooking(req.body);
  const booking = await bookingService.bookTickets(
    req.user._id,
    req.params.id,
    req.body.tickets
  );
  res.status(201).json(booking);
};

export const getMyBookings = async (req, res) => {
  const bookings = await bookingService.getMyBookings(req.user._id);
  res.status(200).json(bookings);
};

export const cancelBooking = async (req, res) => {
  const booking = await bookingService.cancelBooking(req.user._id, req.params.id);
  res.status(200).json(booking);
};