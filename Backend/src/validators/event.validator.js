import { EVENT_CATEGORIES } from "../models/Event.js";
import ApiError from "../utils/ApiError.js";

export const validateEvent = (body, isUpdate = false) => {
  const { eventCode, name, venue, category, date, price, seatsAvailable } =
    body;
  if (!isUpdate) {
    const missing =
      !eventCode ||
      !name ||
      !venue ||
      !category ||
      !date ||
      price === undefined ||
      seatsAvailable === undefined;

    if (missing) {
      throw new ApiError(
        400,
        "eventCode, name, venue, category, date, price and seatsAvailable are required",
      );
    }
  }
  if (category !== undefined && !EVENT_CATEGORIES.includes(category)) {
    throw new ApiError(
      400, `Category must be one of: ${EVENT_CATEGORIES.join(", ")}`,
    );
  }
  if (date !== undefined && isNaN(new Date(date).getTime())) {
    throw new ApiError(400, "Date is not valid");
  }

  if (price !== undefined && (typeof price !== "number" || price < 0)) {
    throw new ApiError(400, "Price must be a number that is 0 or more");
  }

  if (
    seatsAvailable !== undefined &&
    (!Number.isInteger(seatsAvailable) || seatsAvailable < 0)
  ) {
    throw new ApiError(
      400,
      "Seats available must be a whole number that is 0 or more",
    );
  }
};


export const validateSeats = ({ seats } = {}) => {
  if (!Number.isInteger(seats) || seats < 1) {
    throw new ApiError(400, 'Seats must be a whole number of at least 1');
  }
};