import Joi from 'joi';
import Booking from '../models/Booking.js';

export const createBookingSchema = Joi.object({
  name: Joi.string().min(2).max(100).required(),
  phone: Joi.string().min(7).max(20).required(),
  email: Joi.string().email().allow('', null),
  preferredDateTime: Joi.date().iso().required(),
  store: Joi.string().hex().length(24).required(),
  message: Joi.string().max(1000).allow('', null),
  product: Joi.string().hex().length(24).allow(null)
});

export async function createBooking(req, res) {
  const booking = await Booking.create(req.body);
  res.status(201).json(booking);
}

