import rateLimit from 'express-rate-limit';
import { Request, Response, Router } from 'express';
import { getAllUsers, getMe, getUser, login, logoutUser, signup } from '../controllers/auth.controller';
import { adminOnly, authenticateUser } from '../middleware/auth.middleware';

const router = Router();

const limit = rateLimit({ windowMs: 15 * 60 * 1000, limit: 30, skipSuccessfulRequests: true });
router.post('/login', limit, login);
router.post('/logout', logoutUser); // Assuming logout might not require authentication
router.post('/signup', limit, signup);

// Authenticated user routes
router.get('/me', authenticateUser, getMe);

// Admin-only routes
router.get('/all', authenticateUser, adminOnly, getAllUsers);
router.get('/:id', authenticateUser, adminOnly, getUser);

export default router;