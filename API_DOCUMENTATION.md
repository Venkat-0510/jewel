# JEWEL Showroom API Documentation

This document provides comprehensive API documentation for the JEWEL Showroom application.

## Base URLs

- **Customer API**: `http://localhost:4001/api`
- **Admin API**: `http://localhost:4002/api`

## Authentication

### Admin API Authentication
The Admin API uses JWT (JSON Web Tokens) for authentication. Include the token in the Authorization header:

```http
Authorization: Bearer <your-jwt-token>
```

## Customer API Endpoints

### Products

#### Get Products List
```http
GET /api/products
```

**Query Parameters:**
- `q` (string): Search query
- `category` (string): Filter by category (Rings, Necklaces, Earrings, Bangles, Bracelets, Sets)
- `metalType` (string): Filter by metal type (Gold, Silver, Platinum)
- `stoneType` (string): Filter by stone type (None, Diamond, Emerald, Ruby, Sapphire, Other)
- `collection` (string): Filter by collection (Wedding, Daily Wear, Diamond Specials, Festive Offers)
- `minPrice` (number): Minimum price filter
- `maxPrice` (number): Maximum price filter
- `limit` (number): Number of items per page (default: 12)
- `page` (number): Page number (default: 1)
- `sort` (string): Sort order (newest, price-low, price-high, name)

**Example Request:**
```http
GET /api/products?category=Rings&metalType=Gold&minPrice=10000&maxPrice=50000&limit=10&page=1
```

**Example Response:**
```json
{
  "items": [
    {
      "_id": "64f1a2b3c4d5e6f7g8h9i0j1",
      "name": "Elegant Gold Ring",
      "sku": "GR001",
      "category": "Rings",
      "collections": ["Wedding", "Daily Wear"],
      "tags": ["elegant", "traditional", "gold"],
      "metalType": "Gold",
      "stoneType": "Diamond",
      "purity": "22K",
      "weight": 3.5,
      "size": "7",
      "makingCharges": 2500,
      "price": 45000,
      "description": "A beautiful gold ring with diamond setting...",
      "images": [
        {
          "url": "https://images.unsplash.com/photo-1605100804763-247f67b3557e?w=400",
          "alt": "Elegant Gold Ring"
        }
      ],
      "createdAt": "2023-09-01T10:00:00.000Z",
      "updatedAt": "2023-09-01T10:00:00.000Z"
    }
  ],
  "total": 1,
  "page": 1,
  "pages": 1,
  "limit": 10
}
```

#### Get Single Product
```http
GET /api/products/:id
```

**Example Request:**
```http
GET /api/products/64f1a2b3c4d5e6f7g8h9i0j1
```

**Example Response:**
```json
{
  "_id": "64f1a2b3c4d5e6f7g8h9i0j1",
  "name": "Elegant Gold Ring",
  "sku": "GR001",
  "category": "Rings",
  "collections": ["Wedding", "Daily Wear"],
  "tags": ["elegant", "traditional", "gold"],
  "metalType": "Gold",
  "stoneType": "Diamond",
  "purity": "22K",
  "weight": 3.5,
  "size": "7",
  "makingCharges": 2500,
  "price": 45000,
  "description": "A beautiful gold ring with diamond setting...",
  "images": [
    {
      "url": "https://images.unsplash.com/photo-1605100804763-247f67b3557e?w=400",
      "alt": "Elegant Gold Ring"
    }
  ],
  "createdAt": "2023-09-01T10:00:00.000Z",
  "updatedAt": "2023-09-01T10:00:00.000Z"
}
```

### Bookings

#### Create Booking
```http
POST /api/bookings
```

**Request Body:**
```json
{
  "name": "John Doe",
  "phone": "9876543210",
  "email": "john@example.com",
  "preferredDateTime": "2023-09-15T14:30:00.000Z",
  "store": "64f1a2b3c4d5e6f7g8h9i0j2",
  "message": "Interested in wedding jewelry",
  "product": "64f1a2b3c4d5e6f7g8h9i0j1"
}
```

**Example Response:**
```json
{
  "_id": "64f1a2b3c4d5e6f7g8h9i0j3",
  "name": "John Doe",
  "phone": "9876543210",
  "email": "john@example.com",
  "preferredDateTime": "2023-09-15T14:30:00.000Z",
  "store": {
    "_id": "64f1a2b3c4d5e6f7g8h9i0j2",
    "name": "JEWEL Main Showroom",
    "address": "123 MG Road, Bangalore"
  },
  "product": {
    "_id": "64f1a2b3c4d5e6f7g8h9i0j1",
    "name": "Elegant Gold Ring"
  },
  "message": "Interested in wedding jewelry",
  "status": "pending",
  "createdAt": "2023-09-01T10:00:00.000Z",
  "updatedAt": "2023-09-01T10:00:00.000Z"
}
```

### Branches

#### Get Branches List
```http
GET /api/branches
```

**Example Response:**
```json
[
  {
    "_id": "64f1a2b3c4d5e6f7g8h9i0j2",
    "name": "JEWEL Main Showroom",
    "address": "123 MG Road, Bangalore, Karnataka 560001",
    "phone": "+91-80-12345678",
    "email": "main@jewel.com",
    "location": {
      "lat": 12.9716,
      "lng": 77.5946
    },
    "hours": "9:00 AM - 8:00 PM",
    "description": "Our flagship showroom in the heart of Bangalore"
  }
]
```

### Rates

#### Get Latest Rates
```http
GET /api/rates/latest
```

**Example Response:**
```json
{
  "_id": "64f1a2b3c4d5e6f7g8h9i0j4",
  "goldRate": 5500,
  "silverRate": 85,
  "notes": "Current market rates",
  "createdAt": "2023-09-01T10:00:00.000Z",
  "updatedAt": "2023-09-01T10:00:00.000Z"
}
```

## Admin API Endpoints

### Authentication

#### Admin Login
```http
POST /api/auth/login
```

**Request Body:**
```json
{
  "username": "admin",
  "password": "admin123"
}
```

**Example Response:**
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "_id": "64f1a2b3c4d5e6f7g8h9i0j5",
    "username": "admin",
    "email": "admin@jewel.com",
    "role": "super_admin"
  }
}
```

#### Create Seed Admin
```http
POST /api/auth/seed
```

**Request Body:**
```json
{
  "username": "admin",
  "password": "admin123"
}
```

### Products (Admin)

#### Get Products List
```http
GET /api/products
Authorization: Bearer <token>
```

#### Create Product
```http
POST /api/products
Authorization: Bearer <token>
```

**Request Body:**
```json
{
  "name": "New Gold Ring",
  "sku": "GR002",
  "category": "Rings",
  "metalType": "Gold",
  "stoneType": "Diamond",
  "purity": "22K",
  "weight": 3.5,
  "size": "7",
  "makingCharges": 2500,
  "price": 45000,
  "description": "A beautiful new gold ring",
  "collections": ["Wedding"],
  "tags": ["elegant", "traditional"],
  "images": [
    {
      "url": "https://example.com/image.jpg",
      "alt": "New Gold Ring"
    }
  ]
}
```

#### Update Product
```http
PUT /api/products/:id
Authorization: Bearer <token>
```

#### Delete Product
```http
DELETE /api/products/:id
Authorization: Bearer <token>
```

#### Upload Product Images
```http
POST /api/products/upload
Authorization: Bearer <token>
Content-Type: multipart/form-data
```

**Form Data:**
- `images[]`: Array of image files (max 8 files)

**Example Response:**
```json
{
  "files": [
    {
      "url": "/uploads/123-file.jpg",
      "alt": "file.jpg"
    }
  ]
}
```

### Bookings (Admin)

#### Get Bookings List
```http
GET /api/bookings
Authorization: Bearer <token>
```

**Query Parameters:**
- `page` (number): Page number
- `limit` (number): Items per page
- `status` (string): Filter by status
- `q` (string): Search query

#### Update Booking Status
```http
PUT /api/bookings/:id
Authorization: Bearer <token>
```

**Request Body:**
```json
{
  "status": "confirmed",
  "notes": "Customer confirmed via phone"
}
```

#### Export Bookings CSV
```http
GET /api/bookings/export/csv
Authorization: Bearer <token>
```

### Customers (Admin)

#### Get Customers List
```http
GET /api/customers
Authorization: Bearer <token>
```

#### Get Customer by Phone
```http
GET /api/customers/:phone
Authorization: Bearer <token>
```

### Branches (Admin)

#### Get Branches List
```http
GET /api/branches
Authorization: Bearer <token>
```

#### Create Branch
```http
POST /api/branches
Authorization: Bearer <token>
```

**Request Body:**
```json
{
  "name": "New Branch",
  "address": "456 New Street, City",
  "phone": "+91-80-98765432",
  "email": "new@jewel.com",
  "location": {
    "lat": 12.9716,
    "lng": 77.5946
  },
  "hours": "9:00 AM - 8:00 PM",
  "description": "New branch description"
}
```

#### Update Branch
```http
PUT /api/branches/:id
Authorization: Bearer <token>
```

#### Delete Branch
```http
DELETE /api/branches/:id
Authorization: Bearer <token>
```

### Rates (Admin)

#### Get Rates History
```http
GET /api/rates
Authorization: Bearer <token>
```

#### Create New Rate
```http
POST /api/rates
Authorization: Bearer <token>
```

**Request Body:**
```json
{
  "goldRate": 5600,
  "silverRate": 90,
  "notes": "Updated market rates"
}
```

## Error Responses

All API endpoints return consistent error responses:

```json
{
  "error": "Error message",
  "message": "Detailed error description",
  "statusCode": 400
}
```

### Common HTTP Status Codes

- `200` - Success
- `201` - Created
- `400` - Bad Request
- `401` - Unauthorized
- `403` - Forbidden
- `404` - Not Found
- `422` - Validation Error
- `500` - Internal Server Error

## Rate Limiting

- **Customer API**: 100 requests per 15 minutes per IP
- **Admin API**: 100 requests per 15 minutes per IP
- **Login Endpoint**: 5 requests per minute per IP

## CORS

The API supports CORS for the following origins:
- `http://localhost` (development)
- `https://yourdomain.com` (production)

## File Upload

### Supported File Types
- Images: JPEG, PNG, GIF, WebP
- Maximum file size: 5MB per file
- Maximum files per request: 8

### Upload Endpoints
- `POST /api/products/upload` (Admin only)

## Webhooks (Future Feature)

Webhooks will be available for:
- New booking created
- Booking status updated
- New product added
- Rate updated

## SDKs and Libraries

### JavaScript/Node.js
```javascript
// Example API call
const response = await fetch('http://localhost:4001/api/products', {
  method: 'GET',
  headers: {
    'Content-Type': 'application/json'
  }
});

const data = await response.json();
```

### Python
```python
import requests

response = requests.get('http://localhost:4001/api/products')
data = response.json()
```

### cURL Examples

**Get Products:**
```bash
curl -X GET "http://localhost:4001/api/products?category=Rings&limit=10" \
  -H "Content-Type: application/json"
```

**Create Booking:**
```bash
curl -X POST "http://localhost:4001/api/bookings" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "John Doe",
    "phone": "9876543210",
    "email": "john@example.com",
    "preferredDateTime": "2023-09-15T14:30:00.000Z",
    "store": "64f1a2b3c4d5e6f7g8h9i0j2"
  }'
```

**Admin Login:**
```bash
curl -X POST "http://localhost:4002/api/auth/login" \
  -H "Content-Type: application/json" \
  -d '{
    "username": "admin",
    "password": "admin123"
  }'
```

## Testing

### Health Check
```http
GET /api/health
```

**Response:**
```json
{
  "status": "ok",
  "timestamp": "2023-09-01T10:00:00.000Z"
}
```

## Support

For API support:
1. Check the error response for details
2. Verify request format and parameters
3. Ensure proper authentication for admin endpoints
4. Check rate limiting if receiving 429 errors

For additional help, refer to the main README.md or create an issue in the repository.
