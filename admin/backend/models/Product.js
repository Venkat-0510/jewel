import mongoose from 'mongoose';

const ImageSchema = new mongoose.Schema(
  {
    url: { type: String, required: true },
    alt: { type: String }
  },
  { _id: false }
);

const ProductSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    sku: { type: String, trim: true, index: true },
    category: {
      type: String,
      enum: ['Rings', 'Necklaces', 'Earrings', 'Bangles', 'Bracelets', 'Sets'],
      required: true
    },
    collections: [{
      type: String,
      enum: ['Wedding', 'Daily Wear', 'Diamond Specials', 'Festive Offers']
    }],
    tags: [{ type: String, trim: true }],
    metalType: { type: String, enum: ['Gold', 'Silver', 'Platinum'], required: true },
    stoneType: { type: String, enum: ['None', 'Diamond', 'Emerald', 'Ruby', 'Sapphire', 'Other'], default: 'None' },
    purity: { type: String, trim: true },
    weight: { type: Number, min: 0 },
    size: { type: String },
    makingCharges: { type: Number, min: 0 },
    price: { type: Number, min: 0 },
    description: { type: String },
    images: { type: [ImageSchema], default: [] },
    metadata: { type: mongoose.Schema.Types.Mixed },
    averageRating: { type: Number, default: 0, min: 0, max: 5 },
    totalReviews: { type: Number, default: 0, min: 0 },
    status: { type: String, enum: ['active', 'inactive', 'draft'], default: 'active' }
  },
  { timestamps: true }
);

export default mongoose.model('Product', ProductSchema);