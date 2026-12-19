import express from 'express';
import { createCart, deleteCart, getCartByUser, updateCart } from '../controllers/cart.controller';
import { authenticateUser } from '../middleware/auth.middleware';

const router = express.Router();

router.post('/new', authenticateUser, createCart);
router.get('/user/:userId', authenticateUser, getCartByUser);
router.put('/:id', authenticateUser, updateCart);
router.delete('/:id', authenticateUser, deleteCart);

export default router;
