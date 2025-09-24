// Wishlist API Tests

import request from 'supertest';
import app from '../app.js';
import Wishlist from '../models/Wishlist.js';
import Product from '../models/Product.js';
import { connectDB, disconnectDB } from '../config/db.js';

describe('Wishlist API', () => {
  let testProduct;

  beforeAll(async () => {
    await connectDB();
  });

  afterAll(async () => {
    await disconnectDB();
  });

  beforeEach(async () => {
    await Wishlist.deleteMany({});
    await Product.deleteMany({});

    // Create test product
    testProduct = new Product({
      name: 'Test Ring',
      category: 'Rings',
      metalType: 'Gold',
      price: 10000,
      description: 'Test ring'
    });
    await testProduct.save();
  });

  describe('GET /api/wishlist/:sessionId', () => {
    it('should return empty wishlist for new session', async () => {
      const sessionId = 'test-session-123';

      const res = await request(app)
        .get(`/api/wishlist/${sessionId}`)
        .expect(200);

      expect(res.body.products).toEqual([]);
      expect(res.body.count).toBe(0);
    });

    it('should return existing wishlist for session', async () => {
      const sessionId = 'test-session-123';
      
      // Create wishlist with product
      const wishlist = new Wishlist({
        sessionId,
        products: [{ productId: testProduct._id }]
      });
      await wishlist.save();

      const res = await request(app)
        .get(`/api/wishlist/${sessionId}`)
        .expect(200);

      expect(res.body.products).toHaveLength(1);
      expect(res.body.count).toBe(1);
    });
  });

  describe('POST /api/wishlist/:sessionId/add', () => {
    it('should add product to wishlist', async () => {
      const sessionId = 'test-session-123';

      const res = await request(app)
        .post(`/api/wishlist/${sessionId}/add`)
        .send({ productId: testProduct._id })
        .expect(200);

      expect(res.body.message).toBe('Product added to wishlist');
      expect(res.body.wishlist.products).toHaveLength(1);
    });

    it('should return 400 for missing product ID', async () => {
      const sessionId = 'test-session-123';

      const res = await request(app)
        .post(`/api/wishlist/${sessionId}/add`)
        .send({})
        .expect(400);

      expect(res.body.error).toBe('Product ID is required');
    });

    it('should return 404 for non-existent product', async () => {
      const sessionId = 'test-session-123';
      const fakeProductId = '507f1f77bcf86cd799439011';

      const res = await request(app)
        .post(`/api/wishlist/${sessionId}/add`)
        .send({ productId: fakeProductId })
        .expect(404);

      expect(res.body.error).toBe('Product not found');
    });

    it('should return 400 for duplicate product', async () => {
      const sessionId = 'test-session-123';

      // Add product first time
      await request(app)
        .post(`/api/wishlist/${sessionId}/add`)
        .send({ productId: testProduct._id })
        .expect(200);

      // Try to add same product again
      const res = await request(app)
        .post(`/api/wishlist/${sessionId}/add`)
        .send({ productId: testProduct._id })
        .expect(400);

      expect(res.body.error).toBe('Product already in wishlist');
    });
  });

  describe('DELETE /api/wishlist/:sessionId/remove/:productId', () => {
    it('should remove product from wishlist', async () => {
      const sessionId = 'test-session-123';
      
      // Add product to wishlist first
      await request(app)
        .post(`/api/wishlist/${sessionId}/add`)
        .send({ productId: testProduct._id })
        .expect(200);

      // Remove product from wishlist
      const res = await request(app)
        .delete(`/api/wishlist/${sessionId}/remove/${testProduct._id}`)
        .expect(200);

      expect(res.body.message).toBe('Product removed from wishlist');
      expect(res.body.wishlist.products).toHaveLength(0);
    });

    it('should return 404 for non-existent wishlist', async () => {
      const sessionId = 'test-session-123';

      const res = await request(app)
        .delete(`/api/wishlist/${sessionId}/remove/${testProduct._id}`)
        .expect(404);

      expect(res.body.error).toBe('Wishlist not found');
    });
  });

  describe('DELETE /api/wishlist/:sessionId/clear', () => {
    it('should clear entire wishlist', async () => {
      const sessionId = 'test-session-123';
      
      // Add product to wishlist first
      await request(app)
        .post(`/api/wishlist/${sessionId}/add`)
        .send({ productId: testProduct._id })
        .expect(200);

      // Clear wishlist
      const res = await request(app)
        .delete(`/api/wishlist/${sessionId}/clear`)
        .expect(200);

      expect(res.body.message).toBe('Wishlist cleared');
      expect(res.body.wishlist.products).toHaveLength(0);
    });

    it('should return 404 for non-existent wishlist', async () => {
      const sessionId = 'test-session-123';

      const res = await request(app)
        .delete(`/api/wishlist/${sessionId}/clear`)
        .expect(404);

      expect(res.body.error).toBe('Wishlist not found');
    });
  });

  describe('GET /api/wishlist/:sessionId/check/:productId', () => {
    it('should return true if product is in wishlist', async () => {
      const sessionId = 'test-session-123';
      
      // Add product to wishlist
      await request(app)
        .post(`/api/wishlist/${sessionId}/add`)
        .send({ productId: testProduct._id })
        .expect(200);

      // Check if product is in wishlist
      const res = await request(app)
        .get(`/api/wishlist/${sessionId}/check/${testProduct._id}`)
        .expect(200);

      expect(res.body.inWishlist).toBe(true);
    });

    it('should return false if product is not in wishlist', async () => {
      const sessionId = 'test-session-123';

      const res = await request(app)
        .get(`/api/wishlist/${sessionId}/check/${testProduct._id}`)
        .expect(200);

      expect(res.body.inWishlist).toBe(false);
    });
  });
});
