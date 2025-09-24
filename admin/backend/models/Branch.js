import mongoose from 'mongoose';

const LocationSchema = new mongoose.Schema(
  {
    lat: { type: Number, required: true },
    lng: { type: Number, required: true }
  },
  { _id: false }
);

const BranchSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    address: { type: String, required: true },
    phone: { type: String, required: true },
    email: { type: String, trim: true },
    location: { type: LocationSchema, required: true },
    hours: { type: String },
    description: { type: String }
  },
  { timestamps: true }
);

export default mongoose.model('Branch', BranchSchema);