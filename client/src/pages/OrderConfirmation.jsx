import { CheckCircle2, Package } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { getOrder } from '../services/account.js';
import { money } from '../services/api.js';

export default function OrderConfirmation() {
  const { id } = useParams();
  const location = useLocation();
  const [order, setOrder] = useState(location.state?.order || null);
  const [error, setError] = useState('');

  useEffect(() => {
    if (order) return;
    getOrder(id).then((res) => setOrder(res.data.order)).catch((err) => setError(err.message));
  }, [id, order]);

  if (error) {
    return <div className="shell grid place-items-center gap-4 py-32 text-center"><h1 className="font-display text-2xl">We could not find that order.</h1><Link to="/account/orders" className="btn-primary">My orders</Link></div>;
  }
  if (!order) return <div className="shell grid place-items-center py-32"><span className="h-8 w-8 animate-spin rounded-full border-2 border-white/15 border-t-accent" /></div>;

  return (
    <div className="shell max-w-3xl py-16">
      <div className="grid place-items-center gap-4 text-center">
        <CheckCircle2 width={44} height={44} className="text-accent" />
        <h1 className="font-display text-4xl">Order placed.</h1>
        <p className="text-sm text-white/60">
          Thanks {order.customer?.name?.split(' ')[0] || 'runner'}. Your order number is <span className="font-mono text-accent">{order.orderNumber}</span>.
        </p>
        {location.state?.emailNote && <p className="rounded-full border border-white/10 px-4 py-2 text-xs text-white/50">{location.state.emailNote}</p>}
      </div>

      <div className="mt-10 space-y-4 rounded-2xl border border-white/10 bg-ink-900 p-6">
        {order.items?.map((item) => (
          <div key={item._id || `${item.name}-${item.size}`} className="flex justify-between text-sm">
            <span>{item.name} · {item.color} · {item.size} × {item.qty}</span>
            <span>{money(item.price * item.qty)}</span>
          </div>
        ))}
        <div className="space-y-1 border-t border-white/10 pt-3 text-sm text-white/60">
          <div className="flex justify-between"><span>Subtotal</span><span>{money(order.subtotal)}</span></div>
          {order.discount > 0 && <div className="flex justify-between"><span>Discount</span><span>−{money(order.discount)}</span></div>}
          <div className="flex justify-between"><span>Shipping</span><span>{order.shippingFee === 0 ? 'Free' : money(order.shippingFee)}</span></div>
          <div className="flex justify-between text-base text-white"><span>Total</span><span className="font-display">{money(order.total)}</span></div>
        </div>
        <p className="flex items-center gap-2 text-xs text-white/40"><Package width={14} height={14} /> Payment: {order.paymentMethod === 'cod' ? 'cash on delivery' : 'card'} · status {order.status}</p>
      </div>

      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link to="/account/orders" className="btn-primary">My orders</Link>
        <Link to="/shop" className="btn-ghost">Keep shopping</Link>
      </div>
    </div>
  );
}
