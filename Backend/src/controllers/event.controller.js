import * as eventService from '../services/event.service.js';
import { validateEvent, validateSeats } from '../validators/event.validator.js';

export const createEvent = async (req, res) => {
  validateEvent(req.body);
  const event = await eventService.createEvent(req.body);
  res.status(201).json(event);
};

export const getEvents = async (req, res) => {
  const events = await eventService.getUpcomingEvents();
  res.status(200).json(events);
};

export const searchEvents = async (req, res) => {
  const events = await eventService.searchEvents(req.query);
  res.status(200).json(events);
};

export const getEvent = async (req, res) => {
  const event = await eventService.getEventById(req.params.id);
  res.status(200).json(event);
};

export const updateEvent = async (req, res) => {
  validateEvent(req.body, true);
  const event = await eventService.updateEvent(req.params.id, req.body);
  res.status(200).json(event);
};

export const deleteEvent = async (req, res) => {
  await eventService.deleteEvent(req.params.id);
  res.status(200).json({ message: 'Event deleted' });
};

export const addSeats = async (req, res) => {
  validateSeats(req.body);
  const event = await eventService.addSeats(req.params.id, req.body.seats);
  res.status(200).json(event);
};