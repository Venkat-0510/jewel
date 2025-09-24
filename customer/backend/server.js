import dotenv from 'dotenv';
dotenv.config();

import http from 'http';
import app from './app.js';
import { connectDb } from './config/db.js';

const PORT = process.env.PORT || 4001;

async function start() {
  await connectDb();
  const server = http.createServer(app);
  server.listen(PORT, () => {
    console.log(`Customer backend listening on port ${PORT}`);
  });
}

start().catch((err) => {
  console.error('Failed to start server', err);
  process.exit(1);
});

