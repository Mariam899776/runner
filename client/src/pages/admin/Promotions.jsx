import { useEffect, useState } from 'react';
import { Plus } from 'lucide-react';
import { createPromotion, promotions as fetchPromotions } from '../../services/admin.js';
import { Loading, Panel, StatusPill, Table } from '../../components/admin/AdminUI.jsx';
import { useToast } from '../../context/ToastContext.jsx';

export default function AdminPromotions() {
  const [rows, setRows] = useState(null);
  const [form, setForm] = useState({ title: '', subtitle: '', code: '', ctaLabel: 'Shop now', ctaHref: '/shop', placement: 'banner' });
  const toast = useToast();

  const load = () => fetchPromotions().then((res) => setRows(res.data.promotions)).catch(() => setRows([]));
  useEffect(load, []);

  const submit = async (e) => {
    e.preventDefault();
    try { await createPromotion(form); toast.success('Promotion created.'); setForm({ ...form, title: '', subtitle: '', code: '' }); load(); } catch (err) { toast.error(err.message); }
  };

  if (!rows) return <Loading />;

  return (
    <div className="space-y-6">
      <header>
        <p className="text-[11px] uppercase tracking-[0.18em] text-accent">Merchandising</p>
        <h1 className="mt-1 font-display text-3xl">Promotions</h1>
      </header>

      <Panel title={`Live banners (${rows.length})`}>
        <Table head={['Title', 'Placement', 'Code', 'CTA', 'Active']}>
          {rows.map((p) => (
            <tr key={p._id}>
              <td className="px-4 py-3">{p.title}</td>
              <td className="px-4 py-3 text-xs">{p.placement}</td>
              <td className="px-4 py-3 font-mono text-xs">{p.code || '—'}</td>
              <td className="px-4 py-3 text-xs">{p.ctaLabel} → {p.ctaHref}</td>
              <td className="px-4 py-3"><StatusPill status={p.active ? 'approved' : 'rejected'} /></td>
            </tr>
          ))}
        </Table>
      </Panel>

      <Panel title="New promotion">
        <form onSubmit={submit} className="grid gap-3 p-5 sm:grid-cols-2">
          <input required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="Title" className="field-input" />
          <input value={form.subtitle} onChange={(e) => setForm({ ...form, subtitle: e.target.value })} placeholder="Subtitle" className="field-input" />
          <input value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase() })} placeholder="Coupon code (optional)" className="field-input" />
          <select value={form.placement} onChange={(e) => setForm({ ...form, placement: e.target.value })} className="field-input">
            <option value="banner">Homepage banner</option><option value="topbar">Top bar</option><option value="hero">Hero</option>
          </select>
          <input value={form.ctaLabel} onChange={(e) => setForm({ ...form, ctaLabel: e.target.value })} placeholder="CTA label" className="field-input" />
          <input value={form.ctaHref} onChange={(e) => setForm({ ...form, ctaHref: e.target.value })} placeholder="CTA link" className="field-input" />
          <button type="submit" className="btn-primary"><Plus width={14} height={14} /> Create promotion</button>
        </form>
      </Panel>
    </div>
  );
}
