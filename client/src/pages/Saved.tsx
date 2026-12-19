import { Link } from 'react-router-dom';
import ProductCard from '../components/ProductCard';
import { useSaved } from '../hooks/useSaved';
export default function Saved() {
  const items = useSaved();
  return <section className="collection"><h1>Saved items</h1>
    {items.length ? <div className="shelf">{items.map(product => <ProductCard product={product} key={product._id}/>)}</div>
      : <p className="empty">Tap the heart on any product to save it here. <Link to="/products">Browse products →</Link></p>}
  </section>;
}
