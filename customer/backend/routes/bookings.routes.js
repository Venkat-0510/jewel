import { Router } from 'express';
import { validate } from '../middlewares/validate.middleware.js';
import { createBooking, createBookingSchema } from '../controllers/bookings.controller.js';

const router = Router();

router.post('/', validate(createBookingSchema), createBooking);

export default router;

