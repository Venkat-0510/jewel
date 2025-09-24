import { Router } from 'express';
import { 
  getWishlist, 
  addToWishlist, 
  removeFromWishlist, 
  clearWishlist, 
  checkWishlistStatus 
} from '../controllers/wishlist.controller.js';

const router = Router();

// Get wishlist for session
router.get('/:sessionId', getWishlist);

// Add product to wishlist
router.post('/:sessionId/add', addToWishlist);

// Remove product from wishlist
router.delete('/:sessionId/remove/:productId', removeFromWishlist);

// Clear entire wishlist
router.delete('/:sessionId/clear', clearWishlist);

// Check if product is in wishlist
router.get('/:sessionId/check/:productId', checkWishlistStatus);

export default router;
