import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import rateLimit from 'express-rate-limit';

import productsRouter from './routes/products.routes.js';
import bookingsRouter from './routes/bookings.routes.js';
import branchesRouter from './routes/branches.routes.js';
import ratesRouter from './routes/rates.routes.js';
import wishlistRouter from './routes/wishlist.routes.js';
import reviewsRouter from './routes/reviews.routes.js';
import miscRouter from './routes/misc.routes.js';
import { notFoundHandler, errorHandler } from './middlewares/error.middleware.js';

const app = express();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

app.use(helmet());
app.use(cors());
app.use(express.json({ limit: '1mb' }));
app.use(morgan('dev'));

const limiter = rateLimit({ windowMs: 60 * 1000, max: 120 });
app.use(limiter);

app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Serve customer static frontend (optional via this server)
app.use(express.static(path.join(__dirname, '../frontend')));

app.use('/api/products', productsRouter);
app.use('/api/bookings', bookingsRouter);
app.use('/api/branches', branchesRouter);
app.use('/api/rates', ratesRouter);
app.use('/api/wishlist', wishlistRouter);
app.use('/api/reviews', reviewsRouter);
app.use('/api', miscRouter);

app.use(notFoundHandler);
app.use(errorHandler);

export default app;

