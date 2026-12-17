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
  const [invoice, setInvoice] = useState(null);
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
          <Table head={['Order', 'Customer', 'Items', 'Total', 'Payment', 'Invoice', 'Status']}>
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
                  <button type="button" onClick={() => setInvoice(o)} className="text-xs uppercase tracking-wider text-white/40 hover:text-accent">Invoice</button>
                </td>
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

      {invoice && (
        <div className="fixed inset-0 z-[80] overflow-y-auto bg-ink-950/85 p-4 print:static print:bg-white print:p-0">
          <div className="mx-auto max-w-2xl rounded-2xl bg-white p-8 text-black print:max-w-none print:rounded-none">
            <div className="flex items-start justify-between">
              <div>
                <p className="font-display text-2xl font-bold tracking-[0.2em]">RUNNER<span style={{ color: '#FF5A1F' }}>.</span></p>
                <p className="mt-1 text-xs text-gray-500">Invoice for {invoice.orderNumber}</p>
              </div>
              <div className="text-right text-xs text-gray-600">
                <p>{new Date(invoice.createdAt).toLocaleDateString()}</p>
                <p className="mt-1 uppercase">{invoice.status} / {invoice.paymentStatus}</p>
              </div>
            </div>

            <div className="mt-6 grid gap-4 text-sm sm:grid-cols-2">
              <div>
                <p className="text-xs uppercase tracking-wider text-gray-500">Billed to</p>
                <p className="mt-1 font-medium">{invoice.customer.name}</p>
                <p className="text-gray-600">{invoice.customer.email}</p>
                <p className="text-gray-600">{invoice.customer.phone}</p>
              </div>
              <div>
                <p className="text-xs uppercase tracking-wider text-gray-500">Ship to</p>
                <p className="mt-1 text-gray-700">
                  {invoice.shippingAddress?.line1}{invoice.shippingAddress?.line2 ? `, ${invoice.shippingAddress.line2}` : ''}<br />
                  {invoice.shippingAddress?.city}, {invoice.shippingAddress?.area}<br />
                  {invoice.shippingAddress?.country}
                </p>
              </div>
            </div>

            <table className="mt-6 w-full text-sm">
              <thead>
                <tr className="border-b border-gray-300 text-left text-xs uppercase tracking-wider text-gray-500">
                  <th className="py-2">Item</th><th className="py-2">Size</th><th className="py-2 text-right">Qty</th><th className="py-2 text-right">Price</th>
                </tr>
              </thead>
              <tbody>
                {invoice.items.map((i) => (
                  <tr key={`${i.product}-${i.size}`} className="border-b border-gray-200">
                    <td className="py-2">{i.name}<span className="block text-xs text-gray-500">{i.color}</span></td>
                    <td className="py-2">{i.size}</td>
                    <td className="py-2 text-right">{i.qty}</td>
                    <td className="py-2 text-right">{money(i.price * i.qty)}</td>
                  </tr>
                ))}
              </tbody>
            </table>

            <div className="mt-4 space-y-1 text-sm">
              <p className="flex justify-between"><span>Subtotal</span><span>{money(invoice.subtotal)}</span></p>
              {invoice.discount > 0 && <p className="flex justify-between text-green-700"><span>Discount</span><span>-{money(invoice.discount)}</span></p>}
              <p className="flex justify-between"><span>Shipping</span><span>{money(invoice.shippingFee)}</span></p>
              <p className="flex justify-between border-t border-gray-300 pt-2 text-base font-semibold"><span>Total</span><span>{money(invoice.total)}</span></p>
            </div>

            <div className="mt-6 flex gap-3 print:hidden">
              <button type="button" onClick={() => window.print()} className="rounded-xl bg-black px-4 py-2 text-sm text-white">Print / save as PDF</button>
              <button type="button" onClick={() => setInvoice(null)} className="rounded-xl border border-gray-300 px-4 py-2 text-sm">Close</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
