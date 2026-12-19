import { Link, useParams } from 'react-router-dom';
import { FiChevronRight, FiTruck } from 'react-icons/fi';
import { useProductDetailsQuery } from '../redux/api/product.api';
import { Buy, Save, money } from '../components/ProductCard';

export default function ProductDetails() {
  const { productId } = useParams();
  const { data, isLoading } = useProductDetailsQuery(productId!);
  if (isLoading) return <p className="empty">Loading...</p>;
  if (!data) return <p className="empty">Product unavailable. <Link to="/products">Shop all</Link></p>;
  const p = data.product;
  return <section className="collection">
    <div className="crumb"><Link to="/">Home</Link><FiChevronRight/><Link to="/products">Shop</Link><FiChevronRight/>{p.name}</div>
    <div className="detail">
      <div className="tile" data-id={p._id}><img src={p.photo} alt={p.name}/></div>
      <div className="detailText"><small>{p.category}</small><h1>{p.name}</h1>
        <strong>{money(p.price)}</strong><p>{p.description}</p>
        <div className="buy"><Buy product={p} full/><Save product={p}/></div>
        <p className="delivery"><FiTruck/> ₹50 delivery per order</p>
      </div>
    </div>
  </section>;
}
