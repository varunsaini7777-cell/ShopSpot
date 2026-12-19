import { NextFunction, Request, Response } from 'express';
import { asyncHandler } from '../utils/asyncHandler';
import Order from '../models/order.model';
import { ShippingInfoType, RequestWithUser } from '../types/types';
import { ApiError } from '../utils/ApiError';
import { Product } from '../models/product.model';
import { priceItems, subtotalOf, lookupCoupon } from '../utils/utils';
import { demoStore, isDemoMode } from '../utils/demoStore';

const now = () => new Date().toISOString();

export const newOrder = asyncHandler(async (req: RequestWithUser, res) => {
    const { shippingInfo, couponCode, total: expected } = req.body;
    const fields = ['address', 'city', 'state', 'country', 'pinCode', 'phone'];
    if (fields.some(key => typeof shippingInfo?.[key] !== 'string' ||
        !shippingInfo[key].trim() || shippingInfo[key].length > 250)) {
        throw new ApiError(400, 'Complete your shipping address and phone number');
    }
    const address = Object.fromEntries(fields.map(key => [key, shippingInfo[key].trim()])) as ShippingInfoType;
    const coupon = couponCode ? await lookupCoupon(couponCode) : null;
    const orderItems = await priceItems(req.body.orderItems);
    const subtotal = subtotalOf(orderItems);
    const tax = Math.round(subtotal * 0.18);
    const shippingCharges = 50;
    const gross = subtotal + tax + shippingCharges;
    const discount = Math.min(gross, coupon?.amount || 0);
    const total = Math.round((gross - discount) * 100) / 100;
    if (!Number.isSafeInteger(Math.round(total * 100)) || expected !== total)
        throw new ApiError(409, 'Price changed. Review your cart before placing the order.');

    const data = { user: String(req.user._id), shippingInfo: address, orderItems,
        subtotal, tax, shippingCharges, discount, total, status: 'Processing' };

    if (isDemoMode) {
        // Recheck the whole basket before modifying any stock.
        const products = orderItems.map(item => demoStore.products.find(p => p._id === item.productId));
        if (products.some((p, i) => !p || p.stock < orderItems[i].quantity || p.price !== orderItems[i].price))
            throw new ApiError(409, 'Product availability changed');
        products.forEach((p, i) => { p.stock -= orderItems[i].quantity; });
        const order = { ...data, _id: demoStore.nextId(), createdAt: now(), updatedAt: now(),
            orderItems: orderItems.map(item => ({ ...item, _id: demoStore.nextId() })) };
        demoStore.orders.unshift(order);
        return res.status(201).json({ success: true, message: 'Order placed successfully', order });
    }

    const order = await Order.db.transaction(async session => {
        for (const { productId, price, quantity } of orderItems) {
            const result = await Product.updateOne({ _id: productId, price, stock: { $gte: quantity } },
                { $inc: { stock: -quantity } }, { session });
            if (result.modifiedCount !== 1) throw new ApiError(409, 'Product availability changed');
        }
        return new Order(data).save({ session });
    });
    return res.status(201).json({ success: true, message: 'Order placed successfully', order });
});

export const updateOrderStatus = asyncHandler(async (req: Request, res: Response) => {
    const { status } = req.body;
    const orderId = req.params.id;
    if (!['Processing', 'Shipped', 'Delivered', 'Pending'].includes(status))
        throw new ApiError(400, 'Invalid order status');

    if (isDemoMode) {
        const order = demoStore.orders.find((item) => item._id === orderId);
        if (!order) {
            throw new ApiError(404, 'Order not found');
        }

        order.status = status;
        order.updatedAt = now();
        return res.status(200).json({ success: true, message: 'Order status updated successfully' });
    }

    const order = await Order.findById(orderId);
    if (!order) {
        throw new ApiError(404, 'Order not found');
    }

    order.status = status;
    await order.save();

    res.status(200).json({ success: true, message: 'Order status updated successfully' });
});

// Delete Order
export const deleteOrder = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
    const orderId = req.params.id;

    if (isDemoMode) {
        const index = demoStore.orders.findIndex((item) => item._id === orderId);
        if (index === -1) return next(new ApiError(404, 'Order not found'));

        demoStore.orders.splice(index, 1);
        return res.status(200).json({ success: true, message: 'Order deleted successfully' });
    }

    const order = await Order.findById(orderId);
    if (!order) return next(new ApiError(404, 'Order not found'));

    await order.deleteOne();

    return res.status(200).json({ success: true, message: 'Order deleted successfully' });
});

// Get User Orders
export const getUserOrders = asyncHandler(async (req: Request, res: Response) => {
    const user = (req as RequestWithUser).user;

    if (isDemoMode) {
        const orders = demoStore.orders.filter((item) => item.user === user._id.toString());
        return res.status(200).json({ success: true, orders });
    }

    const orders = await Order.find({ user: user._id });

    return res.status(200).json({ success: true, orders });
});

// Get All Orders
export const getAllOrders = asyncHandler(async (req: Request, res: Response) => {
    if (isDemoMode) {
        const orders = demoStore.orders.map((order) => ({
            ...order,
            user: demoStore.users.find((item) => item._id === order.user) || { _id: order.user, name: 'Demo User', email: 'demo@example.com' },
        }));

        return res.status(200).json({ success: true, orders });
    }

    const orders = await Order.find().populate('user', 'name email');

    return res.status(200).json({ success: true, orders });
});

// Get Single Order
export const getOrder = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
    const orderId = req.params.id;

    if (isDemoMode) {
        const viewer = (req as RequestWithUser).user;
        const order = demoStore.orders.find(item => item._id === orderId &&
            (viewer.role === 'admin' || item.user === String(viewer._id)));
        if (!order) return next(new ApiError(404, 'Order not found'));

        return res.status(200).json({
            success: true,
            order: {
                ...order,
                user: demoStore.users.find((item) => item._id === order.user) || { _id: order.user, name: 'Demo User', email: 'demo@example.com' },
            },
        });
    }

    const viewer = (req as RequestWithUser).user;
    const order = await Order.findOne({ _id: orderId, ...(viewer.role === 'admin' ? {} : { user: viewer._id }) }).populate('user', 'name email');

    if (!order) return next(new ApiError(404, 'Order not found'));

    return res.status(200).json({ success: true, order });
});
