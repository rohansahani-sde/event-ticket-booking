import Event from '../models/Event.js';
import ApiError from '../utils/ApiError.js';

// Makes user text safe to use inside a regular expression
const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

export const createEvent = async (data) => {
  const eventCode = data.eventCode.trim().toUpperCase();

  const existing = await Event.findOne({ eventCode });
  if (existing) {
    throw new ApiError(409, `Event code ${eventCode} already exists`);
  }

  return Event.create({ ...data, eventCode });
};

export const getUpcomingEvents = async () => {
  return Event.find({ date: { $gte: new Date() } }).sort({ date: 1 });
};

export const getEventById = async (id) => {
  const event = await Event.findById(id);
  if (!event) {
    throw new ApiError(404, 'Event not found');
  }
  return event;
};

export const searchEvents = async (filters) => {
  const { name, venue, category, startDate, endDate, minPrice, maxPrice } = filters;

  // Always start from upcoming events
  const query = { date: { $gte: new Date() } };

  if (name) query.name = { $regex: escapeRegex(name), $options: 'i' };
  if (venue) query.venue = { $regex: escapeRegex(venue), $options: 'i' };
  if (category) query.category = category;

  if (startDate) {
    const start = new Date(startDate);
    if (isNaN(start.getTime())) throw new ApiError(400, 'startDate is not valid');
    // A start date in the past should not bring back old events
    if (start > query.date.$gte) query.date.$gte = start;
  }

  if (endDate) {
    const end = new Date(endDate);
    if (isNaN(end.getTime())) throw new ApiError(400, 'endDate is not valid');
    end.setHours(23, 59, 59, 999); // include the whole end day
    query.date.$lte = end;
  }

  const hasMin = minPrice !== undefined && minPrice !== '';
  const hasMax = maxPrice !== undefined && maxPrice !== '';
  if (hasMin || hasMax) {
    query.price = {};
    if (hasMin) query.price.$gte = Number(minPrice);
    if (hasMax) query.price.$lte = Number(maxPrice);
  }

  return Event.find(query).sort({ date: 1 });
};

export const updateEvent = async (id, data) => {
  const event = await getEventById(id);

  if (data.eventCode) {
    data.eventCode = data.eventCode.trim().toUpperCase();

    // Another event (not this one) must not already use this code
    const duplicate = await Event.findOne({ eventCode: data.eventCode, _id: { $ne: id } });
    if (duplicate) {
      throw new ApiError(409, `Event code ${data.eventCode} already exists`);
    }
  }

  // seatsAvailable is not here on purpose: seats change only through bookings and add-seats
  const editableFields = ['eventCode', 'name', 'venue', 'category', 'date', 'price'];
  editableFields.forEach((field) => {
    if (data[field] !== undefined) {
      event[field] = data[field];
    }
  });

  await event.save();
  return event;
};

export const deleteEvent = async (id) => {
  const event = await getEventById(id);
  await event.deleteOne();
};

export const addSeats = async (id, seats) => {
  const event = await Event.findByIdAndUpdate(
    id,
    { $inc: { seatsAvailable: seats } },
    { new: true }
  );
  if (!event) {
    throw new ApiError(404, 'Event not found');
  }
  return event;
};