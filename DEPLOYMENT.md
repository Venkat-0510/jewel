# JEWEL Showroom - Deployment Guide

This guide covers deploying the JEWEL Showroom application using Docker and other deployment methods.

## Prerequisites

- Docker and Docker Compose
- Node.js 18+ (for local development)
- MongoDB (for local development)
- Git

## Quick Start with Docker

### 1. Clone the Repository
```bash
git clone <repository-url>
cd jewelry-showroom
```

### 2. Environment Setup
Create environment files for both backends:

**Customer Backend (.env)**
```bash
cp customer/backend/.env.example customer/backend/.env
```

**Admin Backend (.env)**
```bash
cp admin/backend/.env.example admin/backend/.env
```

### 3. Start with Docker Compose
```bash
docker-compose up -d
```

This will start:
- MongoDB on port 27017
- Customer backend on port 4001
- Admin backend on port 4002
- Nginx reverse proxy on port 80

### 4. Access the Application
- **Customer Frontend**: http://localhost
- **Admin Panel**: http://localhost/admin
- **Customer API**: http://localhost/api
- **Admin API**: http://localhost/admin/api

### 5. Seed Initial Data
```bash
# Seed customer data
docker-compose exec customer_backend node seed.js

# Seed admin data
docker-compose exec admin_backend node seed.js
```

## Manual Deployment

### 1. Database Setup
```bash
# Start MongoDB
mongod --dbpath /path/to/your/db

# Or use MongoDB Atlas (cloud)
# Update MONGODB_URI in .env files
```

### 2. Backend Setup

**Customer Backend:**
```bash
cd customer/backend
npm install
npm run dev
```

**Admin Backend:**
```bash
cd admin/backend
npm install
npm run dev
```

### 3. Frontend Setup
The frontend files are static and can be served by any web server:
- Nginx
- Apache
- Node.js static server
- CDN (CloudFront, Cloudflare)

## Production Deployment

### 1. Environment Variables

**Customer Backend (.env):**
```env
NODE_ENV=production
PORT=4001
MONGODB_URI=mongodb://username:password@host:port/database
CORS_ORIGIN=https://yourdomain.com
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100
```

**Admin Backend (.env):**
```env
NODE_ENV=production
PORT=4002
MONGODB_URI=mongodb://username:password@host:port/database
JWT_SECRET=your-super-secret-jwt-key
ALLOW_SEED=false
CORS_ORIGIN=https://yourdomain.com
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100
```

### 2. SSL Configuration
1. Obtain SSL certificates (Let's Encrypt recommended)
2. Update nginx.conf with SSL configuration
3. Redirect HTTP to HTTPS

### 3. Database Security
- Use strong passwords
- Enable authentication
- Configure firewall rules
- Regular backups

### 4. Monitoring
- Set up health checks
- Monitor logs
- Use PM2 for process management
- Set up alerts

## Cloud Deployment

### AWS Deployment

1. **EC2 Instance Setup:**
```bash
# Install Docker
sudo yum update -y
sudo yum install -y docker
sudo systemctl start docker
sudo systemctl enable docker

# Install Docker Compose
sudo curl -L "https://github.com/docker/compose/releases/download/v2.20.0/docker-compose-$(uname -s)-$(uname -m)" -o /usr/local/bin/docker-compose
sudo chmod +x /usr/local/bin/docker-compose
```

2. **RDS MongoDB Setup:**
- Create RDS MongoDB instance
- Update MONGODB_URI in environment files
- Configure security groups

3. **Application Load Balancer:**
- Create ALB
- Configure target groups
- Set up SSL termination

### DigitalOcean Deployment

1. **Droplet Setup:**
```bash
# Create droplet with Docker pre-installed
# Or install manually:
curl -fsSL https://get.docker.com -o get-docker.sh
sh get-docker.sh
```

2. **Database:**
- Use DigitalOcean Managed MongoDB
- Or install MongoDB on droplet

3. **Domain and SSL:**
- Point domain to droplet IP
- Use Let's Encrypt for SSL

### Heroku Deployment

1. **Prepare for Heroku:**
```bash
# Add Procfile to each backend
echo "web: npm start" > customer/backend/Procfile
echo "web: npm start" > admin/backend/Procfile
```

2. **Deploy:**
```bash
# Install Heroku CLI
# Create apps
heroku create jewelry-customer-api
heroku create jewelry-admin-api

# Set environment variables
heroku config:set MONGODB_URI=your-mongodb-uri -a jewelry-customer-api
heroku config:set MONGODB_URI=your-mongodb-uri -a jewelry-admin-api

# Deploy
git subtree push --prefix=customer/backend heroku main
git subtree push --prefix=admin/backend heroku main
```

## Monitoring and Maintenance

### 1. Health Checks
```bash
# Check application health
curl http://localhost/health

# Check individual services
curl http://localhost/api/health
curl http://localhost/admin/api/health
```

### 2. Logs
```bash
# View Docker logs
docker-compose logs -f

# View specific service logs
docker-compose logs -f customer_backend
docker-compose logs -f admin_backend
```

### 3. Database Backup
```bash
# Backup MongoDB
mongodump --uri="mongodb://username:password@host:port/database" --out=backup/

# Restore MongoDB
mongorestore --uri="mongodb://username:password@host:port/database" backup/database/
```

### 4. Updates
```bash
# Pull latest changes
git pull origin main

# Rebuild and restart
docker-compose down
docker-compose up -d --build
```

## Troubleshooting

### Common Issues

1. **Port Conflicts:**
   - Check if ports 80, 4001, 4002, 27017 are available
   - Update docker-compose.yml if needed

2. **Database Connection:**
   - Verify MongoDB is running
   - Check connection string
   - Ensure network connectivity

3. **CORS Issues:**
   - Update CORS_ORIGIN in environment files
   - Check nginx configuration

4. **File Upload Issues:**
   - Check upload directory permissions
   - Verify file size limits
   - Check disk space

### Performance Optimization

1. **Enable Gzip Compression:**
   - Already configured in nginx.conf

2. **Static File Caching:**
   - Already configured in nginx.conf

3. **Database Indexing:**
   - Add indexes for frequently queried fields
   - Monitor query performance

4. **CDN Integration:**
   - Use CloudFront or Cloudflare
   - Serve static assets from CDN

## Security Considerations

1. **Environment Variables:**
   - Never commit .env files
   - Use strong, unique passwords
   - Rotate secrets regularly

2. **Database Security:**
   - Enable authentication
   - Use SSL connections
   - Regular security updates

3. **Application Security:**
   - Keep dependencies updated
   - Use HTTPS in production
   - Implement rate limiting
   - Validate all inputs

4. **Server Security:**
   - Keep OS updated
   - Configure firewall
   - Use SSH keys
   - Regular security audits

## Support

For deployment issues:
1. Check logs first
2. Verify environment configuration
3. Test individual components
4. Check network connectivity
5. Review security settings

For additional help, refer to the main README.md or create an issue in the repository.
