import mongoose from 'mongoose';

const BookingSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    phone: { type: String, required: true, trim: true },
    email: { type: String, trim: true },
    preferredDateTime: { type: Date, required: true },
    store: { type: mongoose.Schema.Types.ObjectId, ref: 'Branch', required: true },
    message: { type: String },
    product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product' },
    status: { type: String, enum: ['pending', 'confirmed', 'visited', 'cancelled'], default: 'pending' }
  },
  { timestamps: true }
);

export default mongoose.model('Booking', BookingSchema);