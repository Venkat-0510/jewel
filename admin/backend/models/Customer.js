import mongoose from 'mongoose';

const CustomerSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    phone: { type: String, required: true, trim: true, unique: true },
    email: { type: String, trim: true },
    address: { type: String },
    city: { type: String },
    state: { type: String },
    pincode: { type: String },
    preferences: {
      categories: [{ type: String }],
      metalTypes: [{ type: String }],
      priceRange: {
        min: { type: Number },
        max: { type: Number }
      }
    },
    totalBookings: { type: Number, default: 0 },
    lastVisit: { type: Date },
    notes: { type: String }
  },
  { timestamps: true }
);

CustomerSchema.index({ phone: 1 });
CustomerSchema.index({ email: 1 });

export default mongoose.model('Customer', CustomerSchema);
