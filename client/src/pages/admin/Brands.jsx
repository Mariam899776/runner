import { useEffect, useState } from 'react';
import { Plus } from 'lucide-react';
import { brands as fetchBrands, createBrand } from '../../services/admin.js';
import { Loading, Panel, Table } from '../../components/admin/AdminUI.jsx';
import { useToast } from '../../context/ToastContext.jsx';

export default function AdminBrands() {
  const [rows, setRows] = useState(null);
  const [form, setForm] = useState({ name: '', description: '' });
  const toast = useToast();

  const load = () => fetchBrands().then((res) => setRows(res.data.brands)).catch(() => setRows([]));
  useEffect(load, []);

  const submit = async (e) => {
    e.preventDefault();
    try { await createBrand(form); toast.success('Brand created.'); setForm({ name: '', description: '' }); load(); } catch (err) { toast.error(err.message); }
  };

  if (!rows) return <Loading />;

  return (
    <div className="space-y-6">
      <header>
        <p className="text-[11px] uppercase tracking-[0.18em] text-accent">Catalogue</p>
        <h1 className="mt-1 font-display text-3xl">Brands</h1>
      </header>
      <Panel title={`${rows.length} brands`}>
        <Table head={['Name', 'Slug', 'Description']}>
          {rows.map((b) => (
            <tr key={b._id}>
              <td className="px-4 py-3">{b.name}</td>
              <td className="px-4 py-3 text-xs text-white/40">{b.slug}</td>
              <td className="px-4 py-3 text-xs text-white/60">{b.description || '—'}</td>
            </tr>
          ))}
        </Table>
      </Panel>
      <Panel title="New brand">
        <form onSubmit={submit} className="grid gap-3 p-5 sm:grid-cols-2">
          <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Brand name" className="field-input" />
          <input value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Short description" className="field-input" />
          <button type="submit" className="btn-primary"><Plus width={14} height={14} /> Add brand</button>
        </form>
      </Panel>
    </div>
  );
}
