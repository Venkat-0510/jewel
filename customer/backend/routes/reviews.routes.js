import { Router } from 'express';
import { 
  createReview, 
  getProductReviews, 
  getAllReviews, 
  updateReviewStatus, 
  voteHelpful 
} from '../controllers/reviews.controller.js';
import { validate } from '../middlewares/validate.middleware.js';
import { createReviewSchema, getReviewsSchema } from '../controllers/reviews.controller.js';

const router = Router();

// Create a new review
router.post('/', validate(createReviewSchema), createReview);

// Get reviews for a specific product
router.get('/product/:productId', validate(getReviewsSchema, 'params'), getProductReviews);

// Get all reviews (for admin - would need auth middleware in production)
router.get('/', getAllReviews);

// Update review approval status (admin only)
router.put('/:reviewId/status', updateReviewStatus);

// Vote helpful for a review
router.post('/:reviewId/vote', voteHelpful);

export default router;
