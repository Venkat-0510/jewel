import mongoose from 'mongoose';

const RateSchema = new mongoose.Schema(
  {
    date: { type: Date, required: true, default: () => new Date() },
    goldRate: { type: Number, required: true, min: 0 },
    silverRate: { type: Number, required: true, min: 0 },
    notes: { type: String }
  },
  { timestamps: true }
);

RateSchema.index({ date: -1 });

export default mongoose.model('Rate', RateSchema);