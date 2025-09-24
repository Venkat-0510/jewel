import Joi from 'joi';
import Review from '../models/Review.js';
import Product from '../models/Product.js';

// Validation schemas
export const createReviewSchema = Joi.object({
  productId: Joi.string().required(),
  customerName: Joi.string().required().max(100),
  customerEmail: Joi.string().email().required().max(255),
  customerPhone: Joi.string().required().max(20),
  rating: Joi.number().integer().min(1).max(5).required(),
  title: Joi.string().required().max(200),
  comment: Joi.string().required().max(1000)
});

export const getReviewsSchema = Joi.object({
  productId: Joi.string().required(),
  page: Joi.number().integer().min(1).default(1),
  limit: Joi.number().integer().min(1).max(50).default(10),
  sort: Joi.string().valid('newest', 'oldest', 'rating-high', 'rating-low', 'helpful').default('newest')
});

// Create a new review
export async function createReview(req, res) {
  try {
    const { productId, customerName, customerEmail, customerPhone, rating, title, comment } = req.body;

    // Verify product exists
    const product = await Product.findById(productId);
    if (!product) {
      return res.status(404).json({ error: 'Product not found' });
    }

    // Check if customer has already reviewed this product
    const existingReview = await Review.findOne({
      productId,
      customerEmail
    });

    if (existingReview) {
      return res.status(400).json({ error: 'You have already reviewed this product' });
    }

    // Create new review
    const review = new Review({
      productId,
      customerName,
      customerEmail,
      customerPhone,
      rating,
      title,
      comment,
      metadata: {
        userAgent: req.get('User-Agent'),
        ipAddress: req.ip,
        sessionId: req.body.sessionId
      }
    });

    await review.save();

    // Update product's average rating
    await updateProductRating(productId);

    res.status(201).json({
      message: 'Review submitted successfully',
      review: {
        _id: review._id,
        rating: review.rating,
        title: review.title,
        comment: review.comment,
        customerName: review.customerName,
        createdAt: review.createdAt,
        formattedDate: review.formattedDate
      }
    });

  } catch (error) {
    console.error('Error creating review:', error);
    res.status(500).json({ error: 'Failed to create review' });
  }
}

// Get reviews for a product
export async function getProductReviews(req, res) {
  try {
    const { productId } = req.params;
    const { page = 1, limit = 10, sort = 'newest' } = req.query;

    // Verify product exists
    const product = await Product.findById(productId);
    if (!product) {
      return res.status(404).json({ error: 'Product not found' });
    }

    // Build sort option
    let sortOption = { createdAt: -1 };
    switch (sort) {
      case 'oldest':
        sortOption = { createdAt: 1 };
        break;
      case 'rating-high':
        sortOption = { rating: -1, createdAt: -1 };
        break;
      case 'rating-low':
        sortOption = { rating: 1, createdAt: -1 };
        break;
      case 'helpful':
        sortOption = { helpfulVotes: -1, createdAt: -1 };
        break;
      default:
        sortOption = { createdAt: -1 };
    }

    const skip = (page - 1) * limit;

    // Get reviews and rating statistics
    const [reviews, totalReviews, averageRating, ratingDistribution] = await Promise.all([
      Review.find({ productId, isApproved: true })
        .sort(sortOption)
        .skip(skip)
        .limit(parseInt(limit))
        .lean(),
      Review.countDocuments({ productId, isApproved: true }),
      Review.getAverageRating(productId),
      Review.getRatingDistribution(productId)
    ]);

    res.json({
      reviews,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total: totalReviews,
        pages: Math.ceil(totalReviews / limit),
        hasMore: page < Math.ceil(totalReviews / limit)
      },
      statistics: {
        averageRating: averageRating.averageRating,
        totalReviews: averageRating.totalReviews,
        ratingDistribution
      }
    });

  } catch (error) {
    console.error('Error getting product reviews:', error);
    res.status(500).json({ error: 'Failed to get reviews' });
  }
}

// Get all reviews (for admin)
export async function getAllReviews(req, res) {
  try {
    const { page = 1, limit = 20, productId, rating, isApproved } = req.query;

    const filter = {};
    if (productId) filter.productId = productId;
    if (rating) filter.rating = parseInt(rating);
    if (isApproved !== undefined) filter.isApproved = isApproved === 'true';

    const skip = (page - 1) * limit;

    const [reviews, total] = await Promise.all([
      Review.find(filter)
        .populate('productId', 'name images')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(parseInt(limit))
        .lean(),
      Review.countDocuments(filter)
    ]);

    res.json({
      reviews,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit)
      }
    });

  } catch (error) {
    console.error('Error getting all reviews:', error);
    res.status(500).json({ error: 'Failed to get reviews' });
  }
}

// Update review approval status (admin only)
export async function updateReviewStatus(req, res) {
  try {
    const { reviewId } = req.params;
    const { isApproved } = req.body;

    const review = await Review.findById(reviewId);
    if (!review) {
      return res.status(404).json({ error: 'Review not found' });
    }

    review.isApproved = isApproved;
    await review.save();

    // Update product rating if review status changed
    if (isApproved !== review.isApproved) {
      await updateProductRating(review.productId);
    }

    res.json({
      message: 'Review status updated successfully',
      review: {
        _id: review._id,
        isApproved: review.isApproved
      }
    });

  } catch (error) {
    console.error('Error updating review status:', error);
    res.status(500).json({ error: 'Failed to update review status' });
  }
}

// Vote helpful (like a review)
export async function voteHelpful(req, res) {
  try {
    const { reviewId } = req.params;
    const { sessionId } = req.body;

    const review = await Review.findById(reviewId);
    if (!review) {
      return res.status(404).json({ error: 'Review not found' });
    }

    // In a real implementation, you'd track which sessions have voted
    // For now, we'll just increment the helpful votes
    review.helpfulVotes += 1;
    await review.save();

    res.json({
      message: 'Vote recorded',
      helpfulVotes: review.helpfulVotes
    });

  } catch (error) {
    console.error('Error voting helpful:', error);
    res.status(500).json({ error: 'Failed to record vote' });
  }
}

// Helper function to update product rating
async function updateProductRating(productId) {
  try {
    const { averageRating, totalReviews } = await Review.getAverageRating(productId);
    
    await Product.findByIdAndUpdate(productId, {
      $set: {
        averageRating,
        totalReviews
      }
    });
  } catch (error) {
    console.error('Error updating product rating:', error);
  }
}
