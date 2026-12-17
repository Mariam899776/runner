import { useState } from 'react';
import { trackOrder } from '../services/catalog.js';
import { money } from '../services/api.js';

export default function Track() {
  const [form, setForm] = useState({ orderNumber: '', email: '' });
  const [order, setOrder] = useState(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    setOrder(null);
    try {
      const res = await trackOrder(form.orderNumber.trim(), form.email.trim());
      setOrder(res.data.order);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="shell max-w-xl py-16">
      <p className="eyebrow">Order tracking</p>
      <h1 className="mt-2 font-display text-4xl">Where is my order?</h1>
      <p className="mt-2 text-sm text-white/50">Enter the order number from your confirmation and the email you used.</p>

      <form onSubmit={submit} className="mt-8 space-y-4 rounded-2xl border border-white/10 bg-ink-900 p-6">
        {error && <p className="rounded-xl border border-red-500/40 bg-red-950/40 px-4 py-3 text-sm text-red-200">{error}</p>}
        <div><label className="field-label" htmlFor="orderNumber">Order number</label><input id="orderNumber" value={form.orderNumber} onChange={(e) => setForm({ ...form, orderNumber: e.target.value })} placeholder="RN-260101-A1B2C3" className="field-input" required /></div>
        <div><label className="field-label" htmlFor="email">Email</label><input id="email" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="field-input" required /></div>
        <button type="submit" disabled={busy} className="btn-primary w-full">{busy ? 'Looking…' : 'Track order'}</button>
      </form>

      {order && (
        <div className="mt-6 space-y-4 rounded-2xl border border-white/10 bg-ink-900 p-6">
          <div className="flex items-center justify-between">
            <p className="font-display text-lg">{order.orderNumber}</p>
            <span className="rounded-full bg-accent/15 px-3 py-1 text-[10px] uppercase tracking-wider text-accent">{order.status}</span>
          </div>
          <ol className="space-y-2">
            {order.statusHistory?.map((h, i) => (
              <li key={i} className="flex items-center gap-3 text-sm text-white/60">
                <span className="h-1.5 w-1.5 rounded-full bg-accent" />
                <span className="capitalize">{h.status}</span>
                <span className="text-xs text-white/30">{new Date(h.at).toLocaleString()}</span>
              </li>
            ))}
          </ol>
          <p className="text-sm text-white/60">Total {money(order.total)}</p>
          {order.trackingNumber && <p className="text-sm">Tracking number <span className="font-mono text-accent">{order.trackingNumber}</span></p>}
        </div>
      )}
    </div>
  );
}
