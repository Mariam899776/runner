import { useEffect, useState } from 'react';
import { Plus } from 'lucide-react';
import { coupons as fetchCoupons, createCoupon, deleteCoupon } from '../../services/admin.js';
import { money } from '../../services/api.js';
import { Loading, Panel, StatusPill, Table } from '../../components/admin/AdminUI.jsx';
import { useToast } from '../../context/ToastContext.jsx';

export default function AdminCoupons() {
  const [rows, setRows] = useState(null);
  const [form, setForm] = useState({ code: '', type: 'percent', value: 10, minSubtotal: 0, maxUses: 100, description: '' });
  const toast = useToast();

  const load = () => fetchCoupons().then((res) => setRows(res.data.coupons)).catch(() => setRows([]));
  useEffect(load, []);

  const submit = async (e) => {
    e.preventDefault();
    try {
      await createCoupon({
        ...form,
        value: form.type === 'percent' ? Number(form.value) : Math.round(Number(form.value) * 100),
        minSubtotal: Math.round(Number(form.minSubtotal) * 100),
        maxUses: Number(form.maxUses),
      });
      toast.success('Coupon created.');
      setForm({ code: '', type: 'percent', value: 10, minSubtotal: 0, maxUses: 100, description: '' });
      load();
    } catch (err) { toast.error(err.message); }
  };

  const remove = async (id) => {
    try { await deleteCoupon(id); toast.success('Coupon removed.'); load(); } catch (err) { toast.error(err.message); }
  };

  if (!rows) return <Loading />;

  return (
    <div className="space-y-6">
      <header>
        <p className="text-[11px] uppercase tracking-[0.18em] text-accent">Discounts</p>
        <h1 className="mt-1 font-display text-3xl">Coupons</h1>
      </header>

      <Panel title={`Codes (${rows.length})`}>
        <Table head={['Code', 'Type', 'Value', 'Min order', 'Used', 'Active', '']}>
          {rows.map((c) => (
            <tr key={c._id}>
              <td className="px-4 py-3 font-mono text-xs">{c.code}</td>
              <td className="px-4 py-3 text-xs">{c.type}</td>
              <td className="px-4 py-3">{c.type === 'percent' ? `${c.value}%` : money(c.value)}</td>
              <td className="px-4 py-3">{money(c.minSubtotal)}</td>
              <td className="px-4 py-3">{c.usedCount}{c.maxUses ? ` / ${c.maxUses}` : ''}</td>
              <td className="px-4 py-3"><StatusPill status={c.active ? 'approved' : 'rejected'} /></td>
              <td className="px-4 py-3 text-right"><button type="button" onClick={() => remove(c._id)} className="text-xs uppercase tracking-wider text-white/40 hover:text-red-400">Delete</button></td>
            </tr>
          ))}
        </Table>
      </Panel>

      <Panel title="New coupon">
        <form onSubmit={submit} className="grid gap-3 p-5 sm:grid-cols-2 lg:grid-cols-3">
          <input required value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase() })} placeholder="CODE" className="field-input" />
          <select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })} className="field-input">
            <option value="percent">Percent off</option><option value="fixed">Fixed amount off</option>
          </select>
          <input type="number" step="0.01" value={form.value} onChange={(e) => setForm({ ...form, value: e.target.value })} placeholder={form.type === 'percent' ? 'Percent' : 'Amount (USD)'} className="field-input" />
          <input type="number" step="0.01" value={form.minSubtotal} onChange={(e) => setForm({ ...form, minSubtotal: e.target.value })} placeholder="Minimum order (USD)" className="field-input" />
          <input type="number" value={form.maxUses} onChange={(e) => setForm({ ...form, maxUses: e.target.value })} placeholder="Max uses (0 = unlimited)" className="field-input" />
          <input value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Description" className="field-input" />
          <button type="submit" className="btn-primary"><Plus width={14} height={14} /> Create coupon</button>
        </form>
      </Panel>
    </div>
  );
}
