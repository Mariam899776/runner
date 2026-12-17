import { useEffect, useState } from 'react';
import { orders as fetchOrders, updateOrder } from '../../services/admin.js';
import { money } from '../../services/api.js';
import { Loading, Panel, StatusPill, Table } from '../../components/admin/AdminUI.jsx';
import { useToast } from '../../context/ToastContext.jsx';

const STATUSES = ['pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled'];

export default function AdminOrders() {
  const [rows, setRows] = useState(null);
  const [status, setStatus] = useState('all');
  const [q, setQ] = useState('');
  const [error, setError] = useState('');
  const toast = useToast();

  const load = () => {
    fetchOrders({ status, q })
      .then((res) => setRows(res.data))
      .catch((err) => setError(err.message));
  };

  useEffect(() => { load(); /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, [status]);

  const change = async (id, next) => {
    try {
      const res = await updateOrder(id, { status: next });
      setRows((list) => list.map((o) => (o._id === id ? res.data.order : o)));
      toast.success('Order updated.');
    } catch (err) {
      toast.error(err.message);
    }
  };

  if (error) return <p className="rounded-xl border border-red-500/40 bg-red-950/30 p-4 text-sm text-red-200">{error}</p>;
  if (!rows) return <Loading />;

  return (
    <div className="space-y-5">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-[11px] uppercase tracking-[0.18em] text-accent">Orders</p>
          <h1 className="mt-1 font-display text-3xl">{rows.length} orders</h1>
        </div>
        <div className="flex flex-wrap gap-2">
          <input value={q} onChange={(e) => setQ(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') load(); }} placeholder="Search order, name or email" className="field-input w-56 py-2 text-sm" />
          <select value={status} onChange={(e) => setStatus(e.target.value)} className="rounded-xl border border-white/15 bg-ink-800 px-3 py-2 text-sm">
            {['all', ...STATUSES].map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
          <button type="button" onClick={load} className="btn-ghost px-4 py-2 text-xs">Search</button>
        </div>
      </header>

      <Panel title="All orders">
        {rows.length === 0 ? <p className="px-5 py-12 text-center text-sm text-white/40">No orders match.</p> : (
          <Table head={['Order', 'Customer', 'Items', 'Total', 'Payment', 'Status']}>
            {rows.map((o) => (
              <tr key={o._id}>
                <td className="px-4 py-3">
                  <span className="block font-mono text-xs">{o.orderNumber}</span>
                  <span className="text-[11px] text-white/40">{new Date(o.createdAt).toLocaleDateString()}</span>
                </td>
                <td className="px-4 py-3">
                  <span className="block">{o.customer.name}</span>
                  <span className="text-[11px] text-white/40">{o.customer.email}</span>
                </td>
                <td className="px-4 py-3 text-xs text-white/60">{o.items.map((i) => `${i.name} ${i.size} ×${i.qty}`).join(', ')}</td>
                <td className="px-4 py-3">{money(o.total)}</td>
                <td className="px-4 py-3"><StatusPill status={o.paymentStatus} /></td>
                <td className="px-4 py-3">
                  <select value={o.status} onChange={(e) => change(o._id, e.target.value)} className="rounded-lg border border-white/15 bg-ink-800 px-2 py-1.5 text-xs">
                    {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                  </select>
                </td>
              </tr>
            ))}
          </Table>
        )}
      </Panel>
    </div>
  );
}
