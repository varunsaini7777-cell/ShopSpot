import { Link } from 'react-router-dom';
import { FiHeart, FiPlus, FiCheck } from 'react-icons/fi';
import { useDispatch, useSelector } from 'react-redux';
import { useSaved, toggleSaved } from '../hooks/useSaved';
import { addToCart } from '../redux/reducers/cart.reducer';
import { RootState } from '../redux/store';
import { Product } from '../types/api-types';
import { notify } from '../utils/util';

export const money = (amount: number) => '₹' + amount.toLocaleString('en-IN', {maximumFractionDigits: 2});
type Props = { product: Product };

export function Save({product}: Props) {
  const saved = useSaved().some(item => item._id === product._id);
  return <button className="save" aria-label={(saved ? 'Unsave ' : 'Save ') + product.name}
    aria-pressed={saved} onClick={() => toggleSaved(product)}><FiHeart/></button>;
}

export function Buy({product, full = false}: Props & {full?: boolean}) {
  const dispatch = useDispatch();
  const item = useSelector((s: RootState) => s.cart.cartItems.find(i => i.productId === product._id));
  const { _id, name, price, photo, stock } = product;
  if (item) return <Link className={full ? 'action' : 'add added'} to="/cart" aria-label="Go to cart">
    <FiCheck/>{full && 'Go to cart'}</Link>;
  return <button className={full ? 'action' : 'add'} disabled={stock < 1} aria-label={'Add to cart: ' + name}
    onClick={() => {
      dispatch(addToCart({ productId: _id, name, price, photo, stock, quantity: 1 }));
      notify(name + ' added to cart', 'success');
    }}><FiPlus/>{full && (stock ? 'Add to cart' : 'Out of stock')}</button>;
}

export default function ProductCard({product}: Props) {
  const url = '/product/' + product._id;
  return <article className="item">
    <div className="tile" data-id={product._id}>
      <Link to={url} aria-label={'View ' + product.name}><img src={product.photo} alt={product.name}/></Link>
      <Save product={product}/>
      {!product.stock && <span>Sold out</span>}
    </div>
    <div className="tileInfo">
      <div><small>{product.category}</small><h3><Link to={url}>{product.name}</Link></h3>
        <strong>{money(product.price)}</strong></div>
      <Buy product={product}/>
    </div>
  </article>;
}
