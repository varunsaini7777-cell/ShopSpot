import test from 'node:test';
import assert from 'node:assert/strict';

const values = new Map();
Object.defineProperty(globalThis, 'localStorage', { value: {
    getItem: key => values.get(key),
    setItem: (key, value) => values.set(key, value),
    removeItem: key => values.delete(key),
} });

const { default: reduce, addToCart, incrementCartItem, decrementCartItem,
    discountApplied, resetCart, persistCart } = await import('../src/redux/reducers/cart.reducer.ts');
const product = { productId: '1', quantity: 1, price: 12000, stock: 2 };

test('quantities respect stock and empty carts cost zero', () => {
    let state = reduce(undefined, addToCart(product));
    state = reduce(state, incrementCartItem('1'));
    state = reduce(state, incrementCartItem('1'));
    assert.equal(state.cartItems[0].quantity, 2);
    assert.equal(state.total, 28370);
    state = reduce(reduce(state, decrementCartItem('1')), decrementCartItem('1'));
    assert.equal(state.total, 0);
});

test('refresh preserves one discount and reset clears restored items', async () => {
    const cart = reduce(undefined, addToCart(product));
    const state = reduce(cart, discountApplied({ code: 'DEMO100', amount: 100 }));
    persistCart(state);
    const { default: restored } = await import('../src/redux/reducers/cart.reducer.ts?reload');
    assert.equal(restored(undefined, { type: 'init' }).total, 14110);
    const cleared = restored(undefined, resetCart());
    persistCart(cleared);
    assert.equal(cleared.cartItems.length, 0);
    assert.equal(values.size, 0);
});

test('invalid storage cannot prevent startup', async () => {
    values.set('cartItems', '{invalid');
    const { default: restored } = await import('../src/redux/reducers/cart.reducer.ts?invalid');
    assert.equal(restored(undefined, { type: 'init' }).total, 0);
});
