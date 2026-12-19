import { Product } from '../models/product.model';
import Coupon from '../models/coupon.model';
import { ApiError } from './ApiError';
import { demoStore, isDemoMode } from './demoStore';

export async function priceItems(input: unknown, allowEmpty = false) {
    if (!Array.isArray(input) || (!allowEmpty && !input.length) || input.length > 100)
        throw new ApiError(400, 'Provide up to 100 different products');

    const quantities = new Map<string, number>();
    for (const item of input) {
        const { productId, quantity } = item || {};
        if (typeof productId !== 'string' || !productId || quantities.has(productId) ||
            !Number.isSafeInteger(quantity) || quantity < 1 ||
            (!isDemoMode && !/^[a-f0-9]{24}$/.test(productId)))
            throw new ApiError(400, 'Invalid product, duplicate item or quantity');
        quantities.set(productId, quantity);
    }

    const products = isDemoMode ? demoStore.products :
        await Product.find({ _id: { $in: [...quantities.keys()] } }).lean();
    return Array.from(quantities, ([productId, quantity]) => {
        const product = products.find(p => String(p._id) === productId);
        if (!product) throw new ApiError(404, 'Product no longer available');
        const { name, photo, price, stock } = product;
        if (!Number.isSafeInteger(stock) || stock < quantity || !Number.isFinite(price) || price < 0)
            throw new ApiError(409, 'Check availability for ' + name);
        return { productId, quantity, name, photo, price };
    });
}

export async function lookupCoupon(value: unknown) {
    if (typeof value !== 'string' || !value.trim()) throw new ApiError(400, 'Provide a coupon code');
    const code = value.trim().toUpperCase();
    const coupon = isDemoMode ? (code === 'DEMO100' ? { code, amount: 100 } : null)
        : await Coupon.findOne({ code });
    if (!coupon || !Number.isFinite(coupon.amount) || coupon.amount <= 0)
        throw new ApiError(404, 'Invalid coupon code');
    return coupon;
}

export const subtotalOf = (items: { price: number; quantity: number }[]) =>
    Math.round(items.reduce((sum, item) => sum + item.price * item.quantity, 0) * 100) / 100;
