import mongoose from 'mongoose';

const WishlistSchema = new mongoose.Schema(
  {
    sessionId: { type: String, required: true, index: true },
    phone: { type: String, index: true }, // Optional: for registered users
    products: [{
      productId: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
      addedAt: { type: Date, default: Date.now }
    }],
    metadata: {
      userAgent: String,
      ipAddress: String,
      lastAccessed: { type: Date, default: Date.now }
    }
  },
  { timestamps: true }
);

// Index for efficient queries
WishlistSchema.index({ sessionId: 1, 'products.productId': 1 });

export default mongoose.model('Wishlist', WishlistSchema);
