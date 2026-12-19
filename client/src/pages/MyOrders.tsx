import { Link } from 'react-router-dom';
import { money } from '../components/ProductCard';
import { useMyOrdersQuery } from '../redux/api/order.api';

export default function MyOrders() {
  const { data, isLoading } = useMyOrdersQuery('');
  if (!data) return <div className="empty">{isLoading ? 'Loading...' : 'Could not load orders.'}</div>;
  return <section className="collection">
    <h1>My orders</h1>
    {!data.orders.length && <p className="empty">No orders yet. <Link to="/products">Shop all →</Link></p>}
    {data.orders.map(order => <article className="orderRow" key={order._id}>
      <div className="tile"><img alt="" src={order.orderItems[0]?.photo}/></div>
      <div><small>{new Date(order.createdAt).toLocaleDateString('en-IN', { dateStyle: 'medium' })}</small>
        <h3>{order.orderItems[0]?.name}{order.orderItems.length > 1 && ' + ' + (order.orderItems.length - 1) + ' more'}</h3>
        <span>{order.status}</span>
      </div>
      <div><strong>{money(order.total)}</strong>
        <Link to={'/order/' + order._id}>View Details</Link></div>
    </article>)}
  </section>;
}
