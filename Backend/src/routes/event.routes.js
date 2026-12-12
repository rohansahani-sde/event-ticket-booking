import express from 'express';
import {
  createEvent,
  getEvents,
  searchEvents,
  getEvent,
  updateEvent,
  deleteEvent,
  addSeats,
} from '../controllers/event.controller.js';
import protect from '../middleware/auth.middleware.js';
import adminOnly from '../middleware/admin.middleware.js';
import { bookEvent } from '../controllers/booking.controller.js';

const router = express.Router();

// Every event route needs a logged-in user
router.use(protect);

router.get('/', getEvents);
router.get('/search', searchEvents);
router.get('/:id', getEvent);

router.post('/', adminOnly, createEvent);
router.put('/:id', adminOnly, updateEvent);
router.delete('/:id', adminOnly, deleteEvent);
router.post('/:id/add-seats', adminOnly, addSeats);


router.post('/:id/book', bookEvent);

export default router;