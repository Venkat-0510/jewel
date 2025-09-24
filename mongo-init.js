// MongoDB initialization script
db = db.getSiblingDB('jewelry_showroom');

// Create collections
db.createCollection('products');
db.createCollection('bookings');
db.createCollection('branches');
db.createCollection('rates');
db.createCollection('wishlists');
db.createCollection('reviews');
db.createCollection('users');

// Create indexes for better performance
db.products.createIndex({ "name": "text", "description": "text", "tags": "text" });
db.products.createIndex({ "category": 1 });
db.products.createIndex({ "metalType": 1 });
db.products.createIndex({ "price": 1 });
db.products.createIndex({ "createdAt": -1 });

db.bookings.createIndex({ "email": 1 });
db.bookings.createIndex({ "phone": 1 });
db.bookings.createIndex({ "status": 1 });
db.bookings.createIndex({ "preferredDateTime": 1 });
db.bookings.createIndex({ "createdAt": -1 });

db.branches.createIndex({ "name": 1 });
db.branches.createIndex({ "location": "2dsphere" });

db.rates.createIndex({ "type": 1 });
db.rates.createIndex({ "date": -1 });

db.wishlists.createIndex({ "sessionId": 1 });
db.wishlists.createIndex({ "phone": 1 });
db.wishlists.createIndex({ "products.productId": 1 });

db.reviews.createIndex({ "productId": 1 });
db.reviews.createIndex({ "rating": 1 });
db.reviews.createIndex({ "isApproved": 1 });
db.reviews.createIndex({ "createdAt": -1 });

db.users.createIndex({ "email": 1 }, { unique: true });
db.users.createIndex({ "username": 1 }, { unique: true });

print('Database initialized successfully!');
