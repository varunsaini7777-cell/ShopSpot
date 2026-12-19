import { notify } from '../utils/util';
import React, { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { RootState } from '../redux/store';
import { incrementCartItem, decrementCartItem, removeCartItem, resetCart, discountApplied } from '../redux/reducers/cart.reducer';
import { useApplyCouponMutation } from '../redux/api/coupon.api';
import { Link } from 'react-router-dom';
import { money } from '../components/ProductCard';

const Cart: React.FC = () => {
  const user = useSelector((s: RootState) => s.user.user);
  const dispatch = useDispatch();
  const { cartItems, subTotal, tax, shippingCharges, total, discount, coupon: appliedCoupon } = useSelector((state: RootState) => state.cart);

  const [couponCode, setCouponCode] = useState('');

  const [applyCoupon, { isLoading: isApplyingCoupon }] = useApplyCouponMutation();

  const handleIncrement = (productId: string) => {
    dispatch(incrementCartItem(productId));
  };

  const handleDecrement = (productId: string) => {
    dispatch(decrementCartItem(productId));
  };

  const handleRemove = (productId: string) => {
    dispatch(removeCartItem(productId));
  };

  const handleClearCart = () => {
    dispatch(resetCart());
  };

  const handleApplyCoupon = async () => {
    try {
      const response = await applyCoupon({ code: couponCode }).unwrap();
      dispatch(discountApplied(response.coupon));

      setCouponCode('');
    } catch (error) {
      notify('Check the coupon code and try again', 'error');
    }
  };

  const handleRemoveCoupon = () => {
    dispatch(discountApplied(null));
  };

  return <section className="collection">
    <h1>Shopping cart</h1>
    {!cartItems.length ? <div className="empty">Your cart is empty. <Link to="/products">Explore the shop →</Link></div> :
      <div className="cartGrid">
        <div>
          {cartItems.map(item => <article key={item.productId} className="cartLine">
            <Link className="tile" to={'/product/' + item.productId} data-id={item.productId}><img src={item.photo} alt={item.name}/></Link>
            <div>
              <Link to={'/product/' + item.productId}>{item.name}</Link>
              <div className="quantity">
                <button aria-label={'Decrease ' + item.name} onClick={() => handleDecrement(item.productId)}>−</button>
                {item.quantity}
                <button aria-label={'Increase ' + item.name} disabled={item.quantity >= item.stock} onClick={() => handleIncrement(item.productId)}>+</button>
              </div>
            </div>
            <div><strong>{money(item.price * item.quantity)}</strong>
              <button className="remove" onClick={() => handleRemove(item.productId)}>Remove</button></div>
          </article>)}
          <div className="cartLinks"><Link to="/products">← Continue shopping</Link><button onClick={handleClearCart}>Clear cart</button></div>
        </div>
        <aside className="summary">
          <h2>Order summary</h2>
          <p>Subtotal <span>{money(subTotal)}</span></p>
          <p>Delivery <span>{money(shippingCharges)}</span></p>
          <p>Tax (18%) <span>{money(tax)}</span></p>
          {appliedCoupon && <p>Discount <span>−{money(discount)}</span></p>}
          {appliedCoupon ? <button className="remove" onClick={handleRemoveCoupon}>Remove {appliedCoupon.code}</button> :
            user ? <form onSubmit={e => { e.preventDefault(); handleApplyCoupon(); }}>
              <input aria-label="Coupon code" placeholder="Enter coupon code" value={couponCode} onChange={e => setCouponCode(e.target.value)}/>
              <button disabled={!couponCode.trim() || isApplyingCoupon}>Apply</button>
            </form> : <Link to="/auth" state={{from:'/cart'}}>Sign in to use a coupon</Link>}
          <p className="sumTotal">Total <strong>{money(total)}</strong></p>
          <Link className="action" to={user ? '/shipping' : '/auth'} state={{from:'/cart'}}>{user ? 'Proceed to shipping' : 'Sign in to checkout'} →</Link>
        </aside>
      </div>}
  </section>;
};

export default Cart;
