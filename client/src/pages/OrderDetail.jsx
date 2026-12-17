import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { cancelOrder, getOrder } from '../services/account.js';
import { money } from '../services/api.js';
import { useToast } from '../context/ToastContext.jsx';

const FLOW = ['pending', 'confirmed', 'processing', 'shipped', 'delivered'];

export default function OrderDetail() {
  const { id } = useParams();
  const toast = useToast();
  const [order, setOrder] = useState(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => { getOrder(id).then((res) => setOrder(res.data.order)).catch(() => {}); }, [id]);

  const cancel = async () => {
    setBusy(true);
    try {
      const res = await cancelOrder(id);
      setOrder(res.data.order);
      toast.success('Order cancelled.');
    } catch (err) { toast.error(err.message); } finally { setBusy(false); }
  };

  if (!order) return <div className="shell grid place-items-center py-32"><span className="h-8 w-8 animate-spin rounded-full border-2 border-white/15 border-t-accent" /></div>;

  const stepIndex = FLOW.indexOf(order.status);
  const canCancel = !['shipped', 'delivered', 'cancelled'].includes(order.status);

  return (
    <div className="shell max-w-3xl py-12">
      <Link to="/account/orders" className="text-xs uppercase tracking-wider text-white/40 hover:text-white">← All orders</Link>
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-display text-3xl">{order.orderNumber}</h1>
        <span className="rounded-full bg-accent/15 px-3 py-1 text-[10px] uppercase tracking-wider text-accent">{order.status}</span>
      </div>

      <ol className="mt-8 flex flex-wrap gap-2 text-[11px] uppercase tracking-wider">
        {FLOW.map((s, i) => (
          <li key={s} className={`rounded-full border px-3 py-1.5 ${i <= stepIndex ? 'border-accent text-accent' : 'border-white/10 text-white/30'}`}>{s}</li>
        ))}
        {order.status === 'cancelled' && <li className="rounded-full border border-red-500/40 px-3 py-1.5 text-red-400">cancelled</li>}
      </ol>

      <div className="mt-8 space-y-3 rounded-2xl border border-white/10 bg-ink-900 p-6">
        {order.items.map((i) => (
          <div key={i._id} className="flex justify-between text-sm">
            <span>{i.name} · {i.color} · {i.size} × {i.qty}</span>
            <span>{money(i.price * i.qty)}</span>
          </div>
        ))}
        <div className="space-y-1 border-t border-white/10 pt-3 text-sm text-white/60">
          <div className="flex justify-between"><span>Subtotal</span><span>{money(order.subtotal)}</span></div>
          {order.discount > 0 && <div className="flex justify-between"><span>Discount</span><span>−{money(order.discount)}</span></div>}
          <div className="flex justify-between"><span>Shipping</span><span>{order.shippingFee === 0 ? 'Free' : money(order.shippingFee)}</span></div>
          <div className="flex justify-between text-base text-white"><span>Total</span><span className="font-display">{money(order.total)}</span></div>
        </div>
      </div>

      <div className="mt-6 rounded-2xl border border-white/10 bg-ink-900 p-6 text-sm text-white/60">
        <p className="font-medium text-white">Shipping to</p>
        <p>{order.customer.name} · {order.customer.phone}</p>
        <p>{[order.shippingAddress.address, order.shippingAddress.building, order.shippingAddress.apartment, order.shippingAddress.area, order.shippingAddress.city, order.shippingAddress.country].filter(Boolean).join(', ')}</p>
        {order.trackingNumber && <p className="mt-2">Tracking: <span className="font-mono text-accent">{order.trackingNumber}</span></p>}
      </div>

      {canCancel && (
        <button type="button" onClick={cancel} disabled={busy} className="btn-ghost mt-6 border-red-500/40 text-red-300 hover:border-red-500">
          {busy ? 'Cancelling…' : 'Cancel this order'}
        </button>
      )}
    </div>
  );
}
