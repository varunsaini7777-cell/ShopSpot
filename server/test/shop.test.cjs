const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const { randomUUID } = require('node:crypto');
const { once } = require('node:events');

process.env.NODE_ENV = 'test';
process.env.MONGO_URI = process.env.TEST_MONGO_URI || '';
process.env.MONGO_DB_NAME = 'shopspot_test_' + randomUUID().replaceAll('-', '');
process.env.JWT_SECRET = randomUUID();
require('ts-node/register/transpile-only');
const mongoose = require('mongoose');
const { app } = require('../src/index');
const connect = require('../src/config/db.config').default;
const { Product } = require('../src/models/product.model');
const Coupon = require('../src/models/coupon.model').default;

let server, base, owner, other, productId;
const account = { name: 'Customer', gender: 'other', dob: '2001-05-12',
    email: 'customer@example.com', password: randomUUID(), role: 'admin' };
const shippingInfo = { address: '42 Demo Road', city: 'Pune', state: 'Maharashtra',
    country: 'India', phone: '9999999999', pinCode: '411001' };

async function request(path, status, cookie = '', body, method = body ? 'POST' : 'GET') {
    const response = await fetch(base + path, { method, headers: { cookie, 'content-type': 'application/json' },
        body: JSON.stringify(body) });
    const data = await response.json();
    assert.equal(response.status, status, path + ' ' + (data.message || ''));
    const header = response.headers.get('set-cookie') || '';
    return { ...data, cookie: header.split(';')[0], header };
}

before(async () => {
    await connect();
    if (process.env.MONGO_URI) {
        await Product.create({ name: 'Watch', price: 12000, stock: 30, category: 'Accessories',
            photo: 'watch.jpg', description: 'Test product' });
        await Coupon.create({ code: 'DEMO100', amount: 100 });
    }
    server = app.listen(0, '127.0.0.1');
    await once(server, 'listening');
    base = 'http://127.0.0.1:' + server.address().port + '/api/v1';
    owner = await request('/auth/signup', 200, '', account);
    other = await request('/auth/signup', 200, '', { ...account, email: 'other@example.com' });
    productId = (await request('/products/latest', 200)).products[0]._id;
});

after(async () => {
    server?.close();
    if (mongoose.connection.name === process.env.MONGO_DB_NAME) await mongoose.connection.dropDatabase();
    await mongoose.disconnect();
});

test('catalog search treats punctuation as literal text', async () => {
    const result = await request('/products/search?search=watch', 200);
    assert.equal(result.products.length, 1);
    const special = await request('/products/search?search=%5B', 200);
    assert.equal(special.products.length, 0);
});

test('registration grants customer access and only sets a cookie', async () => {
    assert.equal(owner.user.role, 'user');
    assert.equal(owner.user.passwordHash, undefined);
    assert.equal(owner.token, undefined);
    assert.match(owner.header, /HttpOnly/);
    await request('/auth/all', 403, owner.cookie);
    await request('/auth/signup', 409, '', account);
    await request('/auth/login', 400, '', { email: account.email });
    await request('/auth/login', 401, '', { ...account, password: 'incorrect' });
    const login = await request('/auth/login', 200, '', account);
    assert.equal(login.user.passwordHash, undefined);
    const me = await request('/auth/me', 200, login.cookie);
    assert.equal(me.user.passwordHash, undefined);
    assert.match((await request('/auth/logout', 200, login.cookie, {})).header, /Expires=.*1970/);
});

test('cart uses catalog prices and is private', async () => {
    const items = [{ productId, quantity: 2, price: 1 }];
    await request('/carts/new', 401, '', { items });
    const { cart } = await request('/carts/new', 201, owner.cookie, { items });
    assert.equal(cart.total, 24000);
    await request('/carts/user/' + owner.user._id, 404, other.cookie);
    await request('/carts/' + cart._id, 404, other.cookie, { items }, 'PUT');
    await request('/carts/' + cart._id, 404, other.cookie, undefined, 'DELETE');
    await request('/carts/' + cart._id, 200, owner.cookie, undefined, 'DELETE');
});

test('invalid baskets leave inventory unchanged', async () => {
    const line = { productId, quantity: 1 };
    const body = { orderItems: [line], total: 14210, shippingInfo };
    const submit = (changes, status) => request('/orders/new', status, owner.cookie, { ...body, ...changes });
    for (const quantity of [0, -1, 1.5, '1']) await submit({ orderItems: [{ productId, quantity }] }, 400);
    await submit({ orderItems: [line, line] }, 400);
    await submit({ orderItems: [] }, 400);
    await submit({ shippingInfo: {} }, 400);
    await submit({ total: 1, discount: 14209 }, 409);
    await submit({ couponCode: 'missing' }, 404);
    await submit({ orderItems: [{ productId, quantity: 31 }] }, 409);
    assert.equal((await request('/products/' + productId, 200)).product.stock, 30);
});

test('checkout validates coupons, stores the address and limits order access', async () => {
    const { coupon } = await request('/coupons/apply', 200, owner.cookie, { code: 'demo100' });
    assert.equal(coupon.amount, 100);
    const { order } = await request('/orders/new', 201, owner.cookie, {
        orderItems: [{ productId, quantity: 1, price: 1 }], shippingInfo, couponCode: coupon.code, total: 14110
    });
    assert.equal(order.subtotal, 12000);
    assert.equal(order.shippingInfo.state, shippingInfo.state);
    assert.equal(order.total, 14110);
    await request('/orders/' + order._id, 200, owner.cookie);
    await request('/orders/' + order._id, 404, other.cookie);
    assert.equal((await request('/orders/my', 200, other.cookie)).orders.length, 0);
    assert.equal((await request('/products/' + productId, 200)).product.stock, 29);
});

test('simultaneous orders cannot oversell the last units', async () => {
    const body = { orderItems: [{ productId, quantity: 29 }], shippingInfo, total: 410690 };
    const responses = await Promise.all([owner, other].map(({ cookie }) =>
        fetch(base + '/orders/new', { method: 'POST', headers: { cookie, 'content-type': 'application/json' },
            body: JSON.stringify(body) })));
    assert.deepEqual(responses.map(r => r.status).sort(), [201, 409]);
    assert.equal((await request('/products/' + productId, 200)).product.stock, 0);
});
