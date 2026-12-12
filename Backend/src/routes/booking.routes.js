import express from 'express';
import { getMyBookings, cancelBooking } from '../controllers/booking.controller.js';
import protect from '../middleware/auth.middleware.js';

const router = express.Router();

router.use(protect);

router.get('/me', getMyBookings);
router.post('/:id/cancel', cancelBooking);

export default router;