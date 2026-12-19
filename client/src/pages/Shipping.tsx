import React, { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { productApi } from '../redux/api/product.api';
import { useNewOrderMutation } from '../redux/api/order.api';
import { resetCart, saveShippingInfo } from '../redux/reducers/cart.reducer';
import { RootState } from '../redux/store';
import { NewOrderRequest } from '../types/api-types';
import { notify } from '../utils/util';
import { money } from '../components/ProductCard';
import { Link } from 'react-router-dom';

const Shipping: React.FC = () => {
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const [placeOrder, { isLoading }] = useNewOrderMutation();
    const { user } = useSelector((state: RootState) => state.user);
    const { shippingInfo, cartItems, coupon, total } = useSelector((state: RootState) => state.cart);

    const [address, setAddress] = useState(shippingInfo.address || '');
    const [city, setCity] = useState(shippingInfo.city || '');
    const [state, setState] = useState(shippingInfo.state || '');
    const [country, setCountry] = useState(shippingInfo.country || '');
    const [pinCode, setPinCode] = useState(shippingInfo.pinCode || '');
    const [phone, setPhone] = useState(shippingInfo.phone || '');

    const submitHandler = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();

        if (!user) {
            notify('Please login to place order', 'error');
            return;
        }

        if (!address || !city || !state || !country || !pinCode || !phone) {
            notify('Please fill all the fields', 'error');
            return;
        }

        if (!cartItems.length) {
            notify('Your cart is empty', 'error');
            navigate('/cart');
            return;
        }

        const nextShippingInfo = { address, city, state, country, pinCode, phone };
        dispatch(saveShippingInfo(nextShippingInfo));

        const orderData: NewOrderRequest = {
            shippingInfo: nextShippingInfo,
            couponCode: coupon?.code,
            total,
            orderItems: cartItems.map(({ productId, quantity }) => ({ productId, quantity })),
        };

        try {
            await placeOrder(orderData).unwrap();
            dispatch(productApi.util.invalidateTags(['Product']));
            dispatch(resetCart());
            notify('Order placed successfully', 'success');
            navigate('/my-orders');
        } catch (error) {
            const message = (error as { data?: { message?: string } }).data?.message;
            notify(message || 'Failed to place order', 'error');
        }
    };

    return (
        <div className="ship">
            <div className="shipPanel">
                <Link className="crumb" to="/cart">← Shopping cart</Link>
                <h2 className="text-2xl font-bold mb-4 text-center">Shipping details</h2>
                <form onSubmit={submitHandler}>
                    <div className="mb-4">
                        <label htmlFor="address" className="block mb-2">Address</label>
                        <input id="address"
                            type="text"
                            value={address}
                            onChange={(e) => setAddress(e.target.value)}
                            className="w-full p-2 border rounded"
                            required
                        />
                    </div>
                    <div className="mb-4">
                        <label htmlFor="city" className="block mb-2">City</label>
                        <input id="city"
                            type="text"
                            value={city}
                            onChange={(e) => setCity(e.target.value)}
                            className="w-full p-2 border rounded"
                            required
                        />
                    </div>
                    <div className="mb-4">
                        <label htmlFor="state" className="block mb-2">State</label>
                        <input id="state"
                            type="text"
                            value={state}
                            onChange={(e) => setState(e.target.value)}
                            className="w-full p-2 border rounded"
                            required
                        />
                    </div>
                    <div className="mb-4">
                        <label htmlFor="country" className="block mb-2">Country</label>
                        <input id="country"
                            type="text"
                            value={country}
                            onChange={(e) => setCountry(e.target.value)}
                            className="w-full p-2 border rounded"
                            required
                        />
                    </div>
                    <div className="mb-4">
                        <label htmlFor="phone" className="block mb-2">Phone</label>
                        <input id="phone"
                            type="tel"
                            value={phone}
                            onChange={(e) => setPhone(e.target.value)}
                            className="w-full p-2 border rounded"
                            required
                        />
                    </div>
                    <div className="mb-4">
                        <label htmlFor="pinCode" className="block mb-2">Pin Code</label>
                        <input id="pinCode"
                            type="text"
                            value={pinCode}
                            onChange={(e) => setPinCode(e.target.value)}
                            className="w-full p-2 border rounded"
                            required
                        />
                    </div>
                    <p className="my-4 font-bold">Total including tax and delivery · {money(total)}</p>
                    <button type="submit" disabled={isLoading || !cartItems.length} className="bg-blue-500 text-white px-4 py-2 rounded w-full">
                        {isLoading ? 'Placing Order...' : 'Place Order'}
                    </button>
                </form>
            </div>
        </div>
    );
};

export default Shipping;
