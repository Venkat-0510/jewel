// Simple test script to verify customer backend is working
import dotenv from 'dotenv';
dotenv.config();

import app from './app.js';
import { connectDb } from './config/db.js';

const PORT = process.env.PORT || 4001;

async function testServer() {
  try {
    console.log('🔧 Testing Customer Backend...');
    
    // Test database connection
    console.log('📊 Connecting to database...');
    await connectDb();
    console.log('✅ Database connected successfully');
    
    // Test server startup
    console.log('🚀 Starting server...');
    const server = app.listen(PORT, () => {
      console.log(`✅ Customer backend running on port ${PORT}`);
      console.log(`🌐 Frontend available at: http://localhost:${PORT}`);
      console.log(`🔗 API endpoints available at: http://localhost:${PORT}/api`);
      console.log('\n📋 Available API endpoints:');
      console.log('  GET  /api/products - List products with filters');
      console.log('  GET  /api/products/:id - Get product details');
      console.log('  POST /api/bookings - Create booking');
      console.log('  GET  /api/branches - List store locations');
      console.log('  GET  /api/rates/latest - Get latest gold/silver rates');
      console.log('  GET  /api/health - Health check');
      
      console.log('\n🎉 Customer side is ready!');
      console.log('Press Ctrl+C to stop the server');
      
      // Graceful shutdown
      process.on('SIGINT', () => {
        console.log('\n🛑 Shutting down server...');
        server.close(() => {
          console.log('✅ Server stopped');
          process.exit(0);
        });
      });
    });
    
  } catch (error) {
    console.error('❌ Error starting server:', error);
    process.exit(1);
  }
}

testServer();
