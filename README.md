## Jewelry Showroom - Full Stack (Customer + Admin)

Two separate frontends (plain HTML/CSS/JS) and RESTful backends (Node/Express/MongoDB with Mongoose). Admin side supports JWT auth and image uploads. Customer side supports catalog, bookings, branches, and rates.

### Structure

```
client/
  customer/
    backend/
    frontend/
  admin/
    backend/
    frontend/
```

### Prerequisites

- Node.js 18+
- MongoDB running locally or Atlas

### Env files

Create `.env` in both backends based on the following:

```
PORT=4001
MONGODB_URI=mongodb://127.0.0.1:27017/jewelry_showroom
JWT_SECRET=change_me
ALLOW_SEED=true
```

Admin backend uses JWT_SECRET and ALLOW_SEED for creating a seed admin.

### Install & Run

```
cd client/customer/backend
npm install
npm run dev

cd ../../admin/backend
npm install
npm run dev
```

Customer backend runs at http://localhost:4001, Admin backend at http://localhost:4002 (if you change PORT accordingly).

### API Overview (Selected)

- Customer
  - GET /api/products?q=&category=&minPrice=&maxPrice&metalType&stoneType&collection&limit&page
  - GET /api/products/:id
  - POST /api/bookings { name, phone, email?, preferredDateTime, store, message?, product? }
  - GET /api/branches
  - GET /api/rates/latest

- Admin (JWT required except /auth)
  - POST /api/auth/login { username, password }
  - POST /api/auth/seed { username?, password? } (when ALLOW_SEED=true)
  - GET /api/products
  - POST /api/products
  - PUT /api/products/:id
  - DELETE /api/products/:id
  - POST /api/products/upload multipart field "images" (max 8) → { files: [{url,alt}] }
  - GET /api/bookings
  - PUT /api/bookings/:id
  - GET /api/bookings/export/csv
  - GET /api/customers
  - GET /api/customers/:phone
  - GET /api/branches, POST /api/branches, PUT /api/branches/:id, DELETE /api/branches/:id
  - GET /api/rates, POST /api/rates

### Sample Requests

Login (Admin)
```
POST http://localhost:4002/api/auth/login
{ "username": "admin", "password": "admin123" }
```

Create Product (Admin)
```
POST http://localhost:4002/api/products (Bearer <JWT>)
{ "name":"Gold Ring","category":"Rings","metalType":"Gold","price":45000 }
```

Upload Images (Admin)
```
POST http://localhost:4002/api/products/upload (Bearer <JWT>) multipart/form-data images[]
→ { files: [{url:"/uploads/123-file.jpg", alt:"file.jpg"}] }
```

Create Booking (Customer)
```
POST http://localhost:4001/api/bookings
{ "name":"Asha","phone":"999999999","preferredDateTime":"2025-12-01T10:00:00.000Z","store":"<branchId>","product":"<productId>" }
```

### Frontends

Both backends serve the respective `frontend/` directory as static files. Open the root URL on each server to access the UI.

### Notes

- Images stored on disk under `uploads/`, DB stores URL path.
- Input validation with Joi, basic rate limiting and security headers enabled.
- Use HTTPS and secure secrets in production.


