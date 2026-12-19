import Cart from '../models/cart.model';
import { RequestWithUser } from '../types/types';
import { ApiError } from '../utils/ApiError';
import { asyncHandler } from '../utils/asyncHandler';
import { demoStore, isDemoMode } from '../utils/demoStore';
import { priceItems, subtotalOf } from '../utils/utils';

const missing = () => new ApiError(404, 'Cart not found');

function saveCart(create: boolean) {
    return asyncHandler(async (req: RequestWithUser, res) => {
        const user = String(req.user._id);
        if (req.body.user !== undefined && req.body.user !== user) throw new ApiError(403, 'Invalid owner');
        const items = await priceItems(req.body.items, true);
        const data = { user, items, total: subtotalOf(items) };
        const id = req.params.id;
        if (isDemoMode) {
            let cart = demoStore.carts.find(c => c.user === user && (create || c._id === id));
            const now = new Date().toISOString();
            if (cart) Object.assign(cart, data, { updatedAt: now });
            else {
                if (!create) throw missing();
                cart = { ...data, _id: demoStore.nextId(), createdAt: now, updatedAt: now };
                demoStore.carts.push(cart);
            }
            return res.status(create ? 201 : 200).json({ success: true, cart });
        }

        const cart = await Cart.findOneAndUpdate(create ? { user } : { user, _id: id },
            { $set: data }, { new: true, upsert: create, runValidators: true });
        if (!cart) throw missing();
        return res.status(create ? 201 : 200).json({ success: true, cart });
    });
}

export const createCart = saveCart(true);
export const updateCart = saveCart(false);

export const getCartByUser = asyncHandler(async (req: RequestWithUser, res) => {
    const user = String(req.user._id);
    if (req.params.userId !== user) throw missing();
    const cart = isDemoMode ? demoStore.carts.find(c => c.user === user) : await Cart.findOne({ user });
    if (!cart) throw missing();
    return res.json({ success: true, cart });
});

export const deleteCart = asyncHandler(async (req: RequestWithUser, res) => {
    const user = String(req.user._id);
    const { id } = req.params;
    if (isDemoMode) {
        const index = demoStore.carts.findIndex(c => c.user === user && c._id === id);
        if (index < 0) throw missing();
        demoStore.carts.splice(index, 1);
    } else if (!await Cart.findOneAndDelete({ user, _id: id })) throw missing();
    return res.json({ success: true, message: 'Cart deleted successfully' });
});
