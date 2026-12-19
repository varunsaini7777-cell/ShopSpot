import dotenv from 'dotenv';
dotenv.config();

import cors from 'cors';
import express, { Application } from 'express';
import cookieParser from 'cookie-parser';
import morgan from 'morgan';
import helmet from 'helmet';
import compression from 'compression';
import rateLimit from 'express-rate-limit';
import mongoSanitize from 'express-mongo-sanitize';
import path from 'path';

import connectDB from './config/db.config';

import authRoutes from './routes/auth.routes';
import couponRoutes from './routes/coupon.routes';
import orderRoutes from './routes/order.routes';
import cartRoutes from './routes/cart.routes';
import productRoutes from './routes/product.route';
import statsRoutes from './routes/stats.route';

import { apiErrorMiddleware } from './utils/ApiError';
export const app: Application = express();

const PORT = process.env.PORT || 5003;
const CLIENT_URL = process.env.CLIENT_URL || 'http://localhost:5173';

// Apply middlewares
app.use(cors({ credentials: true, origin: CLIENT_URL }));
app.use(helmet({ contentSecurityPolicy: { directives: { imgSrc: ["'self'", 'data:', 'https:'] } } }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
if (process.env.NODE_ENV !== 'test') app.use(morgan('dev'));
app.use(compression());
app.use(mongoSanitize());

// Rate limiting
const limiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 100,
    standardHeaders: true,
    legacyHeaders: false,
});
app.use('/api', limiter);

// API routes
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/products', productRoutes);
app.use('/api/v1/orders', orderRoutes);
app.use('/api/v1/carts', cartRoutes);
app.use('/api/v1/coupons', couponRoutes);
app.use('/api/v1/stats', statsRoutes);

app.get('/api/health', (_req, res) => res.json({ success: true }));
app.use('/api', (_req, res) => res.status(404).json({ success: false, message: 'Route not found' }));

if (process.env.NODE_ENV === 'production') {
    const dist = path.resolve(__dirname, '../../client/dist');
    app.use(express.static(dist));
    app.get('*', (_req, res) => res.sendFile(path.join(dist, 'index.html')));
} else {
    app.get('/', (_req, res) => res.send('API is running'));
}

app.use(apiErrorMiddleware);

if (require.main === module) {
    connectDB().then(() => {
        const host = process.env.NODE_ENV === 'production' ? '0.0.0.0' : '127.0.0.1';
        app.listen(Number(PORT), host, () => console.log('Server running on port', PORT));
    }).catch(error => {
        console.error('Startup failed. Check MongoDB configuration.', error.name);
        process.exit(1);
    });
}
