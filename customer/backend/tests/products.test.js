// Product API Tests

import request from 'supertest';
import app from '../app.js';
import Product from '../models/Product.js';
import { connectDB, disconnectDB } from '../config/db.js';

describe('Product API', () => {
  beforeAll(async () => {
    await connectDB();
  });

  afterAll(async () => {
    await disconnectDB();
  });

  beforeEach(async () => {
    await Product.deleteMany({});
  });

  describe('GET /api/products', () => {
    it('should return empty array when no products exist', async () => {
      const res = await request(app)
        .get('/api/products')
        .expect(200);

      expect(res.body).toHaveProperty('items');
      expect(res.body.items).toEqual([]);
      expect(res.body.total).toBe(0);
    });

    it('should return products with pagination', async () => {
      // Create test products
      const products = [
        {
          name: 'Test Ring 1',
          category: 'Rings',
          metalType: 'Gold',
          price: 10000,
          description: 'Test ring 1'
        },
        {
          name: 'Test Ring 2',
          category: 'Rings',
          metalType: 'Silver',
          price: 5000,
          description: 'Test ring 2'
        }
      ];

      await Product.insertMany(products);

      const res = await request(app)
        .get('/api/products')
        .expect(200);

      expect(res.body.items).toHaveLength(2);
      expect(res.body.total).toBe(2);
      expect(res.body.page).toBe(1);
    });

    it('should filter products by category', async () => {
      const products = [
        {
          name: 'Test Ring',
          category: 'Rings',
          metalType: 'Gold',
          price: 10000,
          description: 'Test ring'
        },
        {
          name: 'Test Necklace',
          category: 'Necklaces',
          metalType: 'Gold',
          price: 15000,
          description: 'Test necklace'
        }
      ];

      await Product.insertMany(products);

      const res = await request(app)
        .get('/api/products?category=Rings')
        .expect(200);

      expect(res.body.items).toHaveLength(1);
      expect(res.body.items[0].category).toBe('Rings');
    });

    it('should filter products by price range', async () => {
      const products = [
        {
          name: 'Cheap Ring',
          category: 'Rings',
          metalType: 'Gold',
          price: 5000,
          description: 'Cheap ring'
        },
        {
          name: 'Expensive Ring',
          category: 'Rings',
          metalType: 'Gold',
          price: 25000,
          description: 'Expensive ring'
        }
      ];

      await Product.insertMany(products);

      const res = await request(app)
        .get('/api/products?minPrice=10000&maxPrice=20000')
        .expect(200);

      expect(res.body.items).toHaveLength(0);
    });

    it('should search products by name', async () => {
      const products = [
        {
          name: 'Gold Ring',
          category: 'Rings',
          metalType: 'Gold',
          price: 10000,
          description: 'Gold ring'
        },
        {
          name: 'Silver Necklace',
          category: 'Necklaces',
          metalType: 'Silver',
          price: 8000,
          description: 'Silver necklace'
        }
      ];

      await Product.insertMany(products);

      const res = await request(app)
        .get('/api/products?q=Gold')
        .expect(200);

      expect(res.body.items).toHaveLength(1);
      expect(res.body.items[0].name).toContain('Gold');
    });

    it('should sort products by price', async () => {
      const products = [
        {
          name: 'Expensive Ring',
          category: 'Rings',
          metalType: 'Gold',
          price: 25000,
          description: 'Expensive ring'
        },
        {
          name: 'Cheap Ring',
          category: 'Rings',
          metalType: 'Gold',
          price: 5000,
          description: 'Cheap ring'
        }
      ];

      await Product.insertMany(products);

      const res = await request(app)
        .get('/api/products?sort=price-low')
        .expect(200);

      expect(res.body.items[0].price).toBe(5000);
      expect(res.body.items[1].price).toBe(25000);
    });
  });

  describe('GET /api/products/:id', () => {
    it('should return a single product', async () => {
      const product = new Product({
        name: 'Test Ring',
        category: 'Rings',
        metalType: 'Gold',
        price: 10000,
        description: 'Test ring'
      });

      await product.save();

      const res = await request(app)
        .get(`/api/products/${product._id}`)
        .expect(200);

      expect(res.body.name).toBe('Test Ring');
      expect(res.body.category).toBe('Rings');
    });

    it('should return 404 for non-existent product', async () => {
      const fakeId = '507f1f77bcf86cd799439011';
      
      const res = await request(app)
        .get(`/api/products/${fakeId}`)
        .expect(404);

      expect(res.body.message).toBe('Product not found');
    });

    it('should return 400 for invalid product ID', async () => {
      const res = await request(app)
        .get('/api/products/invalid-id')
        .expect(400);
    });
  });
});
