import { Link } from 'react-router-dom';
import { Brand } from './Header';
export default function Footer() {
  return <footer className="wrap foot"><Brand/>
    <Link to="/products">Shop all</Link><Link to="/saved">Saved</Link>
    <Link to="/my-orders">My orders</Link><small>© {new Date().getFullYear()} ShopSpot</small>
  </footer>;
}
