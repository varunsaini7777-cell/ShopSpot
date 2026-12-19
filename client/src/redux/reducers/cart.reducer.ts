import { type PayloadAction, createSlice } from '@reduxjs/toolkit';
import type { CartReducerIntialState, CartItem, ShippingInfo } from '../../types/api-types';

function emptyCart(): CartReducerIntialState {
    return {
        loading: false, cartItems: [], subTotal: 0, tax: 0, shippingCharges: 0,
        discount: 0, total: 0, coupon: null,
        shippingInfo: { address: '', city: '', state: '', country: '', pinCode: '', phone: '' },
    };
}

function calculate(state: CartReducerIntialState) {
    if (!state.cartItems.length) state.coupon = null;
    const sum = state.cartItems.reduce((acc, item) => acc + item.price * item.quantity, 0);
    state.subTotal = Math.round(sum * 100) / 100;
    state.tax = Math.round(state.subTotal * 0.18);
    state.shippingCharges = state.cartItems.length ? 50 : 0;
    const gross = state.subTotal + state.tax + state.shippingCharges;
    state.discount = Math.min(gross, state.coupon?.amount || 0);
    state.total = Math.round((gross - state.discount) * 100) / 100;
}

function restore() {
    const state = emptyCart();
    try {
        const items = JSON.parse(localStorage.getItem('cartItems') || '[]');
        if (Array.isArray(items)) state.cartItems = items.filter(item =>
            typeof item?.productId === 'string' && Number.isFinite(item.price) && item.price >= 0 &&
            Number.isSafeInteger(item.quantity) && item.quantity > 0 && item.quantity <= item.stock);
        const coupon = JSON.parse(localStorage.getItem('cartCoupon') || 'null');
        if (typeof coupon?.code === 'string' && Number.isFinite(coupon.amount) && coupon.amount > 0)
            state.coupon = coupon;
    } catch { /* Storage may be unavailable or contain invalid JSON. */ }
    calculate(state);
    return state;
}

export function persistCart(state: CartReducerIntialState) {
    try {
        localStorage.removeItem('shippingInfo');
        if (state.cartItems.length) localStorage.setItem('cartItems', JSON.stringify(state.cartItems));
        else localStorage.removeItem('cartItems');
        if (state.coupon) localStorage.setItem('cartCoupon', JSON.stringify(state.coupon));
        else localStorage.removeItem('cartCoupon');
    } catch { /* Continue in memory if the browser blocks storage. */ }
}

export const cartReducer = createSlice({
    name: 'cart',
    initialState: restore(),
    reducers: {
        addToCart(state, { payload }: PayloadAction<CartItem>) {
            if (payload.stock < 1 || payload.quantity < 1) return;
            const item = state.cartItems.find(i => i.productId === payload.productId);
            const quantity = Math.min((item?.quantity || 0) + payload.quantity, payload.stock);
            if (item) Object.assign(item, payload, { quantity });
            else state.cartItems.push({ ...payload, quantity });
            calculate(state);
        },
        removeCartItem(state, action: PayloadAction<string>) {
            state.cartItems = state.cartItems.filter(i => i.productId !== action.payload);
            calculate(state);
        },
        incrementCartItem(state, action: PayloadAction<string>) {
            const item = state.cartItems.find(i => i.productId === action.payload);
            if (item && item.quantity < item.stock) item.quantity++;
            calculate(state);
        },
        decrementCartItem(state, action: PayloadAction<string>) {
            const item = state.cartItems.find(i => i.productId === action.payload);
            if (item && --item.quantity === 0)
                state.cartItems = state.cartItems.filter(i => i.productId !== action.payload);
            calculate(state);
        },
        discountApplied(state, action: PayloadAction<CartReducerIntialState['coupon']>) {
            state.coupon = action.payload;
            calculate(state);
        },
        saveShippingInfo(state, action: PayloadAction<ShippingInfo>) {
            state.shippingInfo = action.payload;
        },
        resetCart: emptyCart,
    },
});

export const { addToCart, removeCartItem, incrementCartItem, decrementCartItem,
    discountApplied, resetCart, saveShippingInfo } = cartReducer.actions;
export default cartReducer.reducer;
