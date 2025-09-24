import Joi from 'joi';
import Booking from '../models/Booking.js';

export const updateBookingSchema = Joi.object({
  status: Joi.string().valid('Pending', 'Confirmed', 'Visited', 'Cancelled'),
  store: Joi.string().hex().length(24),
  notes: Joi.string().allow('', null),
  staff: Joi.string().allow('', null),
  reminderAt: Joi.date().iso().allow(null)
});

export async function listBookings(req, res) {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 100;
    const skip = (page - 1) * limit;
    
    // Build filter object
    const filter = {};
    if (req.query.status) {
      filter.status = req.query.status;
    }
    if (req.query.q) {
      filter.$or = [
        { name: { $regex: req.query.q, $options: 'i' } },
        { phone: { $regex: req.query.q, $options: 'i' } },
        { email: { $regex: req.query.q, $options: 'i' } }
      ];
    }
    
    // Get total count
    const total = await Booking.countDocuments(filter);
    
    // Get bookings with pagination
    const items = await Booking.find(filter)
      .sort({ createdAt: -1 })
      .populate('product')
      .populate('store')
      .skip(skip)
      .limit(limit);
    
    const pages = Math.ceil(total / limit);
    
    res.json({
      items,
      total,
      page,
      pages,
      limit
    });
  } catch (error) {
    console.error('Error fetching bookings:', error);
    res.status(500).json({ message: 'Error fetching bookings' });
  }
}

export async function updateBooking(req, res) {
  const updated = await Booking.findByIdAndUpdate(req.params.id, req.body, { new: true });
  if (!updated) return res.status(404).json({ message: 'Not found' });
  res.json(updated);
}

export async function exportCsv(req, res) {
  const items = await Booking.find().sort({ createdAt: -1 });
  const header = 'id,name,phone,email,preferredDateTime,status\n';
  const rows = items.map(b => `${b._id},${b.name},${b.phone},${b.email || ''},${b.preferredDateTime.toISOString()},${b.status}`).join('\n');
  const csv = header + rows;
  res.setHeader('Content-Type', 'text/csv');
  res.setHeader('Content-Disposition', 'attachment; filename="bookings.csv"');
  res.send(csv);
}

export async function getBooking(req, res) {
  try {
    const booking = await Booking.findById(req.params.id)
      .populate('product')
      .populate('store');
    
    if (!booking) {
      return res.status(404).json({ message: 'Booking not found' });
    }
    
    res.json(booking);
  } catch (error) {
    console.error('Error fetching booking:', error);
    res.status(500).json({ message: 'Error fetching booking' });
  }
}

