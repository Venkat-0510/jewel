// Booking API Tests

import request from 'supertest';
import app from '../app.js';
import Booking from '../models/Booking.js';
import Branch from '../models/Branch.js';
import Product from '../models/Product.js';
import { connectDB, disconnectDB } from '../config/db.js';

describe('Booking API', () => {
  let testBranch;
  let testProduct;

  beforeAll(async () => {
    await connectDB();
  });

  afterAll(async () => {
    await disconnectDB();
  });

  beforeEach(async () => {
    await Booking.deleteMany({});
    await Branch.deleteMany({});
    await Product.deleteMany({});

    // Create test branch
    testBranch = new Branch({
      name: 'Test Branch',
      address: '123 Test Street',
      phone: '+91-80-12345678',
      location: { lat: 12.9716, lng: 77.5946 }
    });
    await testBranch.save();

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

  describe('POST /api/bookings', () => {
    it('should create a new booking', async () => {
      const bookingData = {
        name: 'John Doe',
        phone: '9876543210',
        email: 'john@example.com',
        preferredDateTime: '2023-12-31T14:30:00.000Z',
        store: testBranch._id,
        product: testProduct._id,
        message: 'Interested in this ring'
      };

      const res = await request(app)
        .post('/api/bookings')
        .send(bookingData)
        .expect(201);

      expect(res.body.name).toBe('John Doe');
      expect(res.body.phone).toBe('9876543210');
      expect(res.body.status).toBe('pending');
    });

    it('should return 400 for missing required fields', async () => {
      const bookingData = {
        name: 'John Doe',
        // Missing phone, email, etc.
      };

      const res = await request(app)
        .post('/api/bookings')
        .send(bookingData)
        .expect(400);

      expect(res.body.error).toBeDefined();
    });

    it('should return 400 for invalid email format', async () => {
      const bookingData = {
        name: 'John Doe',
        phone: '9876543210',
        email: 'invalid-email',
        preferredDateTime: '2023-12-31T14:30:00.000Z',
        store: testBranch._id,
        product: testProduct._id
      };

      const res = await request(app)
        .post('/api/bookings')
        .send(bookingData)
        .expect(400);
    });

    it('should return 400 for invalid phone format', async () => {
      const bookingData = {
        name: 'John Doe',
        phone: '123', // Too short
        email: 'john@example.com',
        preferredDateTime: '2023-12-31T14:30:00.000Z',
        store: testBranch._id,
        product: testProduct._id
      };

      const res = await request(app)
        .post('/api/bookings')
        .send(bookingData)
        .expect(400);
    });

    it('should return 400 for past date', async () => {
      const pastDate = new Date();
      pastDate.setDate(pastDate.getDate() - 1);

      const bookingData = {
        name: 'John Doe',
        phone: '9876543210',
        email: 'john@example.com',
        preferredDateTime: pastDate.toISOString(),
        store: testBranch._id,
        product: testProduct._id
      };

      const res = await request(app)
        .post('/api/bookings')
        .send(bookingData)
        .expect(400);
    });

    it('should return 404 for non-existent store', async () => {
      const fakeBranchId = '507f1f77bcf86cd799439011';

      const bookingData = {
        name: 'John Doe',
        phone: '9876543210',
        email: 'john@example.com',
        preferredDateTime: '2023-12-31T14:30:00.000Z',
        store: fakeBranchId,
        product: testProduct._id
      };

      const res = await request(app)
        .post('/api/bookings')
        .send(bookingData)
        .expect(404);
    });

    it('should return 404 for non-existent product', async () => {
      const fakeProductId = '507f1f77bcf86cd799439011';

      const bookingData = {
        name: 'John Doe',
        phone: '9876543210',
        email: 'john@example.com',
        preferredDateTime: '2023-12-31T14:30:00.000Z',
        store: testBranch._id,
        product: fakeProductId
      };

      const res = await request(app)
        .post('/api/bookings')
        .send(bookingData)
        .expect(404);
    });
  });

  describe('GET /api/bookings', () => {
    beforeEach(async () => {
      // Create test bookings
      const bookings = [
        {
          name: 'John Doe',
          phone: '9876543210',
          email: 'john@example.com',
          preferredDateTime: '2023-12-31T14:30:00.000Z',
          store: testBranch._id,
          product: testProduct._id,
          status: 'pending'
        },
        {
          name: 'Jane Smith',
          phone: '9876543211',
          email: 'jane@example.com',
          preferredDateTime: '2024-01-01T10:00:00.000Z',
          store: testBranch._id,
          product: testProduct._id,
          status: 'confirmed'
        }
      ];

      await Booking.insertMany(bookings);
    });

    it('should return all bookings', async () => {
      const res = await request(app)
        .get('/api/bookings')
        .expect(200);

      expect(res.body).toHaveLength(2);
    });

    it('should filter bookings by status', async () => {
      const res = await request(app)
        .get('/api/bookings?status=pending')
        .expect(200);

      expect(res.body).toHaveLength(1);
      expect(res.body[0].status).toBe('pending');
    });

    it('should search bookings by name', async () => {
      const res = await request(app)
        .get('/api/bookings?q=John')
        .expect(200);

      expect(res.body).toHaveLength(1);
      expect(res.body[0].name).toContain('John');
    });
  });
});
