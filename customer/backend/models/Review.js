import mongoose from 'mongoose';

const ReviewSchema = new mongoose.Schema(
  {
    productId: { 
      type: mongoose.Schema.Types.ObjectId, 
      ref: 'Product', 
      required: true,
      index: true
    },
    customerName: { 
      type: String, 
      required: true,
      trim: true,
      maxlength: 100
    },
    customerEmail: { 
      type: String, 
      required: true,
      trim: true,
      lowercase: true,
      maxlength: 255
    },
    customerPhone: { 
      type: String, 
      required: true,
      trim: true,
      maxlength: 20
    },
    rating: { 
      type: Number, 
      required: true,
      min: 1,
      max: 5,
      index: true
    },
    title: { 
      type: String, 
      required: true,
      trim: true,
      maxlength: 200
    },
    comment: { 
      type: String, 
      required: true,
      trim: true,
      maxlength: 1000
    },
    isVerified: { 
      type: Boolean, 
      default: false 
    },
    isApproved: { 
      type: Boolean, 
      default: true 
    },
    helpfulVotes: { 
      type: Number, 
      default: 0 
    },
    metadata: {
      userAgent: String,
      ipAddress: String,
      sessionId: String
    }
  },
  { 
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true }
  }
);

// Indexes for efficient queries
ReviewSchema.index({ productId: 1, isApproved: 1 });
ReviewSchema.index({ rating: 1, isApproved: 1 });
ReviewSchema.index({ createdAt: -1 });

// Virtual for formatted date
ReviewSchema.virtual('formattedDate').get(function() {
  return this.createdAt.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });
});

// Static method to get average rating for a product
ReviewSchema.statics.getAverageRating = async function(productId) {
  const result = await this.aggregate([
    { $match: { productId: productId, isApproved: true } },
    { $group: { _id: null, averageRating: { $avg: '$rating' }, totalReviews: { $sum: 1 } } }
  ]);
  
  return result.length > 0 ? {
    averageRating: Math.round(result[0].averageRating * 10) / 10,
    totalReviews: result[0].totalReviews
  } : { averageRating: 0, totalReviews: 0 };
};

// Static method to get rating distribution for a product
ReviewSchema.statics.getRatingDistribution = async function(productId) {
  const result = await this.aggregate([
    { $match: { productId: productId, isApproved: true } },
    { $group: { _id: '$rating', count: { $sum: 1 } } },
    { $sort: { _id: -1 } }
  ]);
  
  const distribution = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
  result.forEach(item => {
    distribution[item._id] = item.count;
  });
  
  return distribution;
};

export default mongoose.model('Review', ReviewSchema);
