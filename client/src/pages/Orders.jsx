import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { myOrders } from '../services/account.js';
import { money } from '../services/api.js';

export default function Orders() {
  const [orders, setOrders] = useState(null);

  useEffect(() => { myOrders().then((res) => setOrders(res.data.orders)).catch(() => setOrders([])); }, []);

  return (
    <div className="shell py-12">
      <p className="eyebrow">Account</p>
      <h1 className="mt-2 font-display text-4xl">My orders</h1>
      <div className="mt-8 space-y-4">
        {orders === null && <p className="text-sm text-white/40">Loading…</p>}
        {orders?.length === 0 && (
          <div className="grid place-items-center gap-3 rounded-2xl border border-white/10 py-20 text-center">
            <p className="font-display text-xl">No orders yet.</p>
            <Link to="/shop" className="btn-primary">Start shopping</Link>
          </div>
        )}
        {orders?.map((o) => (
          <Link key={o._id} to={`/account/orders/${o._id}`} className="block rounded-2xl border border-white/10 bg-ink-900 p-5 transition-colors hover:border-accent/40">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="font-display text-lg">{o.orderNumber}</p>
                <p className="text-xs text-white/40">{new Date(o.createdAt).toLocaleString()}</p>
              </div>
              <span className={`rounded-full px-3 py-1 text-[10px] uppercase tracking-wider ${o.status === 'delivered' ? 'bg-emerald-500/15 text-emerald-400' : o.status === 'cancelled' ? 'bg-red-500/15 text-red-400' : 'bg-accent/15 text-accent'}`}>{o.status}</span>
              <span className="font-display">{money(o.total)}</span>
            </div>
            <p className="mt-2 text-sm text-white/50">{o.items.map((i) => `${i.name} (${i.size}) ×${i.qty}`).join(' · ')}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}
