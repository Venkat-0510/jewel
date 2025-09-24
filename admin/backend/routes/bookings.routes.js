import { Router } from 'express';
import { requireAuth } from '../middlewares/auth.middleware.js';
import { validate } from './util.js';
import { listBookings, getBooking, updateBooking, exportCsv, updateBookingSchema } from '../controllers/bookings.controller.js';

const router = Router();

router.get('/', requireAuth, listBookings);
router.get('/:id', requireAuth, getBooking);
router.put('/:id', requireAuth, validate(updateBookingSchema), updateBooking);
router.get('/export/csv', requireAuth, exportCsv);

export default router;

