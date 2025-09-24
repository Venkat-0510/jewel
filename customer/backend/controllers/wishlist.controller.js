import Wishlist from '../models/Wishlist.js';
import Product from '../models/Product.js';

// Get or create wishlist for session
export async function getWishlist(req, res) {
  try {
    const { sessionId } = req.params;
    
    let wishlist = await Wishlist.findOne({ sessionId })
      .populate('products.productId', 'name price images category metalType stoneType')
      .lean();

    if (!wishlist) {
      wishlist = {
        sessionId,
        products: [],
        metadata: {
          userAgent: req.get('User-Agent'),
          ipAddress: req.ip,
          lastAccessed: new Date()
        }
      };
      
      const newWishlist = new Wishlist(wishlist);
      await newWishlist.save();
    } else {
      // Update last accessed time
      await Wishlist.findByIdAndUpdate(wishlist._id, {
        'metadata.lastAccessed': new Date()
      });
    }

    // Filter out products that no longer exist
    const validProducts = wishlist.products.filter(item => item.productId);
    
    res.json({
      sessionId: wishlist.sessionId,
      products: validProducts,
      count: validProducts.length
    });

  } catch (error) {
    console.error('Error getting wishlist:', error);
    res.status(500).json({ error: 'Failed to get wishlist' });
  }
}

// Add product to wishlist
export async function addToWishlist(req, res) {
  try {
    const { sessionId } = req.params;
    const { productId } = req.body;

    if (!productId) {
      return res.status(400).json({ error: 'Product ID is required' });
    }

    // Verify product exists
    const product = await Product.findById(productId);
    if (!product) {
      return res.status(404).json({ error: 'Product not found' });
    }

    let wishlist = await Wishlist.findOne({ sessionId });
    
    if (!wishlist) {
      // Create new wishlist
      wishlist = new Wishlist({
        sessionId,
        products: [{ productId, addedAt: new Date() }],
        metadata: {
          userAgent: req.get('User-Agent'),
          ipAddress: req.ip,
          lastAccessed: new Date()
        }
      });
    } else {
      // Check if product already exists
      const existingProduct = wishlist.products.find(
        item => item.productId.toString() === productId
      );

      if (existingProduct) {
        return res.status(400).json({ error: 'Product already in wishlist' });
      }

      // Add product to wishlist
      wishlist.products.push({ productId, addedAt: new Date() });
      wishlist.metadata.lastAccessed = new Date();
    }

    await wishlist.save();

    // Return updated wishlist with populated product data
    const updatedWishlist = await Wishlist.findById(wishlist._id)
      .populate('products.productId', 'name price images category metalType stoneType')
      .lean();

    res.json({
      message: 'Product added to wishlist',
      wishlist: {
        sessionId: updatedWishlist.sessionId,
        products: updatedWishlist.products,
        count: updatedWishlist.products.length
      }
    });

  } catch (error) {
    console.error('Error adding to wishlist:', error);
    res.status(500).json({ error: 'Failed to add product to wishlist' });
  }
}

// Remove product from wishlist
export async function removeFromWishlist(req, res) {
  try {
    const { sessionId, productId } = req.params;

    const wishlist = await Wishlist.findOne({ sessionId });
    
    if (!wishlist) {
      return res.status(404).json({ error: 'Wishlist not found' });
    }

    // Remove product from wishlist
    wishlist.products = wishlist.products.filter(
      item => item.productId.toString() !== productId
    );
    
    wishlist.metadata.lastAccessed = new Date();
    await wishlist.save();

    // Return updated wishlist with populated product data
    const updatedWishlist = await Wishlist.findById(wishlist._id)
      .populate('products.productId', 'name price images category metalType stoneType')
      .lean();

    res.json({
      message: 'Product removed from wishlist',
      wishlist: {
        sessionId: updatedWishlist.sessionId,
        products: updatedWishlist.products,
        count: updatedWishlist.products.length
      }
    });

  } catch (error) {
    console.error('Error removing from wishlist:', error);
    res.status(500).json({ error: 'Failed to remove product from wishlist' });
  }
}

// Clear entire wishlist
export async function clearWishlist(req, res) {
  try {
    const { sessionId } = req.params;

    const wishlist = await Wishlist.findOne({ sessionId });
    
    if (!wishlist) {
      return res.status(404).json({ error: 'Wishlist not found' });
    }

    wishlist.products = [];
    wishlist.metadata.lastAccessed = new Date();
    await wishlist.save();

    res.json({
      message: 'Wishlist cleared',
      wishlist: {
        sessionId: wishlist.sessionId,
        products: [],
        count: 0
      }
    });

  } catch (error) {
    console.error('Error clearing wishlist:', error);
    res.status(500).json({ error: 'Failed to clear wishlist' });
  }
}

// Check if product is in wishlist
export async function checkWishlistStatus(req, res) {
  try {
    const { sessionId, productId } = req.params;

    const wishlist = await Wishlist.findOne({ 
      sessionId,
      'products.productId': productId
    });

    res.json({
      inWishlist: !!wishlist,
      productId
    });

  } catch (error) {
    console.error('Error checking wishlist status:', error);
    res.status(500).json({ error: 'Failed to check wishlist status' });
  }
}
