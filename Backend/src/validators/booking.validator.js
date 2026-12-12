import ApiError from '../utils/ApiError.js';

export const validateBooking = ({ tickets } = {}) => {
  if (!Number.isInteger(tickets) || tickets < 1) {
    throw new ApiError(400, 'Tickets must be a whole number of at least 1');
  }
};