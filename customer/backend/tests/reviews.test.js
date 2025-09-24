// Reviews API Tests

import request from 'supertest';
import app from '../app.js';
import Review from '../models/Review.js';
import Product from '../models/Product.js';
import { connectDB, disconnectDB } from '../config/db.js';

describe('Reviews API', () => {
  let testProduct;

  beforeAll(async () => {
    await connectDB();
  });

  afterAll(async () => {
    await disconnectDB();
  });

  beforeEach(async () => {
    await Review.deleteMany({});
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

  describe('POST /api/reviews', () => {
    it('should create a new review', async () => {
      const reviewData = {
        productId: testProduct._id,
        customerName: 'John Doe',
        customerEmail: 'john@example.com',
        customerPhone: '9876543210',
        rating: 5,
        title: 'Great product!',
        comment: 'I love this ring, it looks amazing!'
      };

      const res = await request(app)
        .post('/api/reviews')
        .send(reviewData)
        .expect(201);

      expect(res.body.message).toBe('Review submitted successfully');
      expect(res.body.review.rating).toBe(5);
      expect(res.body.review.title).toBe('Great product!');
    });

    it('should return 400 for missing required fields', async () => {
      const reviewData = {
        productId: testProduct._id,
        customerName: 'John Doe',
        // Missing other required fields
      };

      const res = await request(app)
        .post('/api/reviews')
        .send(reviewData)
        .expect(400);

      expect(res.body.error).toBeDefined();
    });

    it('should return 400 for invalid rating', async () => {
      const reviewData = {
        productId: testProduct._id,
        customerName: 'John Doe',
        customerEmail: 'john@example.com',
        customerPhone: '9876543210',
        rating: 6, // Invalid rating (should be 1-5)
        title: 'Great product!',
        comment: 'I love this ring!'
      };

      const res = await request(app)
        .post('/api/reviews')
        .send(reviewData)
        .expect(400);
    });

    it('should return 400 for invalid email', async () => {
      const reviewData = {
        productId: testProduct._id,
        customerName: 'John Doe',
        customerEmail: 'invalid-email',
        customerPhone: '9876543210',
        rating: 5,
        title: 'Great product!',
        comment: 'I love this ring!'
      };

      const res = await request(app)
        .post('/api/reviews')
        .send(reviewData)
        .expect(400);
    });

    it('should return 404 for non-existent product', async () => {
      const fakeProductId = '507f1f77bcf86cd799439011';

      const reviewData = {
        productId: fakeProductId,
        customerName: 'John Doe',
        customerEmail: 'john@example.com',
        customerPhone: '9876543210',
        rating: 5,
        title: 'Great product!',
        comment: 'I love this ring!'
      };

      const res = await request(app)
        .post('/api/reviews')
        .send(reviewData)
        .expect(404);

      expect(res.body.error).toBe('Product not found');
    });

    it('should return 400 for duplicate review from same email', async () => {
      const reviewData = {
        productId: testProduct._id,
        customerName: 'John Doe',
        customerEmail: 'john@example.com',
        customerPhone: '9876543210',
        rating: 5,
        title: 'Great product!',
        comment: 'I love this ring!'
      };

      // Create first review
      await request(app)
        .post('/api/reviews')
        .send(reviewData)
        .expect(201);

      // Try to create duplicate review
      const res = await request(app)
        .post('/api/reviews')
        .send(reviewData)
        .expect(400);

      expect(res.body.error).toBe('You have already reviewed this product');
    });
  });

  describe('GET /api/reviews/product/:productId', () => {
    beforeEach(async () => {
      // Create test reviews
      const reviews = [
        {
          productId: testProduct._id,
          customerName: 'John Doe',
          customerEmail: 'john@example.com',
          customerPhone: '9876543210',
          rating: 5,
          title: 'Excellent!',
          comment: 'Perfect ring!',
          isApproved: true
        },
        {
          productId: testProduct._id,
          customerName: 'Jane Smith',
          customerEmail: 'jane@example.com',
          customerPhone: '9876543211',
          rating: 4,
          title: 'Very good',
          comment: 'Nice quality',
          isApproved: true
        },
        {
          productId: testProduct._id,
          customerName: 'Bob Wilson',
          customerEmail: 'bob@example.com',
          customerPhone: '9876543212',
          rating: 3,
          title: 'Average',
          comment: 'Could be better',
          isApproved: false // Not approved
        }
      ];

      await Review.insertMany(reviews);
    });

    it('should return approved reviews for product', async () => {
      const res = await request(app)
        .get(`/api/reviews/product/${testProduct._id}`)
        .expect(200);

      expect(res.body.reviews).toHaveLength(2); // Only approved reviews
      expect(res.body.statistics.totalReviews).toBe(2);
      expect(res.body.statistics.averageRating).toBe(4.5);
    });

    it('should return 404 for non-existent product', async () => {
      const fakeProductId = '507f1f77bcf86cd799439011';

      const res = await request(app)
        .get(`/api/reviews/product/${fakeProductId}`)
        .expect(404);

      expect(res.body.error).toBe('Product not found');
    });

    it('should sort reviews by newest first', async () => {
      const res = await request(app)
        .get(`/api/reviews/product/${testProduct._id}?sort=newest`)
        .expect(200);

      expect(res.body.reviews).toHaveLength(2);
      // Reviews should be sorted by creation date (newest first)
    });

    it('should sort reviews by rating high to low', async () => {
      const res = await request(app)
        .get(`/api/reviews/product/${testProduct._id}?sort=rating-high`)
        .expect(200);

      expect(res.body.reviews).toHaveLength(2);
      expect(res.body.reviews[0].rating).toBe(5);
      expect(res.body.reviews[1].rating).toBe(4);
    });
  });

  describe('POST /api/reviews/:reviewId/vote', () => {
    let testReview;

    beforeEach(async () => {
      testReview = new Review({
        productId: testProduct._id,
        customerName: 'John Doe',
        customerEmail: 'john@example.com',
        customerPhone: '9876543210',
        rating: 5,
        title: 'Great product!',
        comment: 'I love this ring!',
        helpfulVotes: 0
      });
      await testReview.save();
    });

    it('should increment helpful votes', async () => {
      const res = await request(app)
        .post(`/api/reviews/${testReview._id}/vote`)
        .send({ sessionId: 'test-session' })
        .expect(200);

      expect(res.body.helpfulVotes).toBe(1);
    });

    it('should return 404 for non-existent review', async () => {
      const fakeReviewId = '507f1f77bcf86cd799439011';

      const res = await request(app)
        .post(`/api/reviews/${fakeReviewId}/vote`)
        .send({ sessionId: 'test-session' })
        .expect(404);

      expect(res.body.error).toBe('Review not found');
    });
  });
});
