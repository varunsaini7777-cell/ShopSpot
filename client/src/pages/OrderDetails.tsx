import { Link, useParams } from 'react-router-dom';
import { money } from '../components/ProductCard';
import { useOrderDetailsQuery } from '../redux/api/order.api';

export default function OrderDetails() {
  const { id } = useParams();
  const { data, isLoading } = useOrderDetailsQuery(id!);
  if (!data) return <p className="empty">{isLoading ? 'Loading...' : 'Could not load this order.'}</p>;
  const { order } = data;
  const address = order.shippingInfo;
  return <section className="collection">
    <Link className="crumb" to="/my-orders">← My orders</Link>
    <h1>Order details</h1>
    <div className="cartGrid">
      <div>
        <p className="orderNumber">#{order._id} · {new Date(order.createdAt).toLocaleDateString('en-IN')} · {order.status}</p>
        {order.orderItems.map(item => <article className="orderRow" key={item._id}>
          <div className="tile"><img alt={item.name} src={item.photo}/></div>
          <div><h3>{item.name}</h3><small>{item.quantity} × {money(item.price)}</small></div>
          <strong>{money(item.price * item.quantity)}</strong>
        </article>)}
        <h2 className="font-bold text-xl mt-8 mb-3">Delivery address</h2>
        <address className="not-italic">{address.address}<br/>
          {[address.city,address.state,address.pinCode,address.country].filter(Boolean).join(', ')}<br/>{address.phone}
        </address>
      </div>
      <aside className="summary"><h2>Order Summary</h2>
        <p>Subtotal <span>{money(order.subtotal)}</span></p>
        <p>Delivery <span>{money(order.shippingCharges)}</span></p>
        <p>Tax <span>{money(order.tax)}</span></p>
        {!!order.discount && <p>Discount <span>−{money(order.discount)}</span></p>}
        <p className="sumTotal">Total <strong>{money(order.total)}</strong></p>
        <Link className="action" to="/products">Continue shopping →</Link>
      </aside>
    </div>
  </section>;
}
