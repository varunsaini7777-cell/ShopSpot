# ShopSpot

ShopSpot is a TypeScript storefront and admin dashboard built with React, Redux Toolkit, Vite, Express and MongoDB. Customers can browse and search products, register, apply a coupon, place an order and review its status. Checkout records an order without collecting a payment.

## Run locally

Use Node.js 24 and npm. From the repository root, run these commands.

```sh
npm run setup
npm run dev
```

Open [the storefront](http://localhost:5173). Vite forwards requests under `/api` to the Express server on port 5003. The [health endpoint](http://127.0.0.1:5003/api/health) checks HTTP availability. Set the shell variable `API_TARGET` if you change the API port.

### Try a demo order

With no MongoDB URI, development mode loads four sample products into memory. Register with a test email and a password of 8 to 128 characters. Add the watch to the cart and apply `DEMO100` for ₹100 off. With the sample price of ₹12,000, 18% tax and ₹50 delivery, the final total is ₹14,110.

Use fictional shipping details. Demo users, stock changes and orders disappear when the API restarts. Guests can add products to their cart before signing in. Saved items, the cart and the coupon are stored in the browser. Saved items are shared across sessions on the same browser. Shipping details stay in memory until checkout or sign-out.

## Persistent setup

Copy `server/.env.example` to `server/.env` for local configuration. Keep real credentials out of Git.

- Set `MONGO_URI` to a MongoDB replica set or Atlas deployment. Checkout uses transactions to reserve stock and save the order together. A standalone MongoDB instance cannot run these transactions. The default database is `shopspot`.
- Set `JWT_SECRET` to a strong random secret of at least 32 characters. Development uses a temporary signing key when this is missing or too short.
- Set `CLIENT_URL` to the storefront origin. Production requires HTTPS for the session cookie.
- Configure the three Cloudinary variables to enable admin image uploads. The API accepts one JPEG, PNG or WebP image up to 5 MB.
- New accounts have the customer role. To create an administrator, register normally and have a trusted database operator set that verified account's role to `admin`. Review any existing admin roles before deployment.
- Existing email-only accounts need a verified password enrollment or reset before they can sign in. No automatic migration or password recovery service is included.

## Build and test

| Command | Purpose |
| --- | --- |
| `npm run setup` | Install the server and client from their lockfiles |
| `npm run dev` | Run both development servers |
| `npm run build` | Compile the server and build the storefront |
| `npm test` | Run API integration tests and browser cart state tests |
| `npm start --prefix server` | Compile and start Express |

For MongoDB integration tests, set `TEST_MONGO_URI` to a dedicated test replica set before running `npm test`. The suite creates and drops a randomly named test database. The GitHub workflow builds both packages and tests the in-memory API and cart on Node.js 24.

For production, build both packages, set `NODE_ENV=production`, configure the database and signing key, and start Express behind HTTPS. Express serves `client/dist` and the API on one origin. Firebase and Stripe are unused in this checkout flow.
