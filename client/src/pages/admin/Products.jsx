import { useEffect, useState } from 'react';
import { Plus, X } from 'lucide-react';
import { brands as fetchBrands, categories as fetchCategories, createProduct, deleteProduct, products as fetchProducts, updateProduct } from '../../services/admin.js';
import { money } from '../../services/api.js';
import { Loading, Panel, StatusPill, Table } from '../../components/admin/AdminUI.jsx';
import { useToast } from '../../context/ToastContext.jsx';

const EMPTY = {
  name: '', description: '', brand: '', category: '', gender: 'unisex', price: 0, discountPrice: null,
  images: '', colors: 'Onyx:#0B0B0B', sizes: '38,39,40,41,42,43,44,45', featured: false, active: true,
};

export default function AdminProducts() {
  const [rows, setRows] = useState(null);
  const [brands, setBrands] = useState([]);
  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState(null);
  const [error, setError] = useState('');
  const toast = useToast();

  const load = () => {
    fetchProducts().then((res) => setRows(res.data.products)).catch((err) => setError(err.message));
    fetchBrands().then((res) => setBrands(res.data.brands)).catch(() => {});
    fetchCategories().then((res) => setCategories(res.data.categories)).catch(() => {});
  };
  useEffect(load, []);

  const openNew = () => setForm({
    ...EMPTY,
    brand: brands[0]?._id || '',
    category: categories[0]?._id || '',
  });

  const submit = async (e) => {
    e.preventDefault();
    const payload = {
      name: form.name,
      description: form.description,
      brand: form.brand,
      category: form.category,
      gender: form.gender,
      price: Math.round(Number(form.price) * 100),
      discountPrice: form.discountPrice ? Math.round(Number(form.discountPrice) * 100) : null,
      images: form.images.split(',').map((s) => s.trim()).filter(Boolean),
      model3d: { url: (form.modelUrl || '').trim() },
      colors: form.colors.split(',').map((pair) => {
        const [name, hex] = pair.split(':');
        return { name: (name || '').trim(), hex: (hex || '#FF5A1F').trim() };
      }).filter((c) => c.name),
      sizes: form.sizes.split(',').map((s) => s.trim()).filter(Boolean),
      featured: form.featured,
      active: form.active,
    };
    try {
      if (form._id) await updateProduct(form._id, payload);
      else await createProduct(payload);
      toast.success(form._id ? 'Product updated.' : 'Product created.');
      setForm(null);
      load();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const archive = async (id) => {
    try { await deleteProduct(id); toast.success('Product archived.'); load(); } catch (err) { toast.error(err.message); }
  };

  if (error) return <p className="rounded-xl border border-red-500/40 bg-red-950/30 p-4 text-sm text-red-200">{error}</p>;
  if (!rows) return <Loading />;

  return (
    <div className="space-y-5">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-[11px] uppercase tracking-[0.18em] text-accent">Products</p>
          <h1 className="mt-1 font-display text-3xl">{rows.length} products</h1>
        </div>
        <button type="button" onClick={openNew} className="btn-primary"><Plus width={15} height={15} /> New product</button>
      </header>

      <Panel title="Catalogue">
        <Table head={['Product', 'Category', 'Price', 'Stock', 'State', '']}>
          {rows.map((p) => (
            <tr key={p._id}>
              <td className="px-4 py-3">
                <span className="block">{p.name}</span>
                <span className="text-[11px] text-white/40">{p.slug}</span>
              </td>
              <td className="px-4 py-3 text-xs text-white/60">{p.category?.name}</td>
              <td className="px-4 py-3">{money(p.discountPrice || p.price)}</td>
              <td className="px-4 py-3">{p.variants?.reduce((n, v) => n + v.stock, 0) ?? 0}</td>
              <td className="px-4 py-3"><StatusPill status={p.active ? 'approved' : 'rejected'} /></td>
              <td className="px-4 py-3 text-right">
                <button type="button" onClick={() => setForm({ ...p, price: p.price / 100, discountPrice: p.discountPrice ? p.discountPrice / 100 : '', images: (p.images || []).join(', '), colors: p.colors.map((c) => `${c.name}:${c.hex}`).join(', '), sizes: p.sizes.join(', ') })} className="text-xs uppercase tracking-wider text-accent">Edit</button>
                <button type="button" onClick={() => archive(p._id)} className="ml-3 text-xs uppercase tracking-wider text-white/40 hover:text-red-400">Archive</button>
              </td>
            </tr>
          ))}
        </Table>
      </Panel>

      {form && (
        <div className="fixed inset-0 z-[110] flex items-start justify-center overflow-y-auto bg-black/70 p-4">
          <form onSubmit={submit} className="mt-10 w-full max-w-2xl space-y-4 rounded-2xl border border-white/10 bg-ink-900 p-6">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-xl">{form._id ? 'Edit product' : 'New product'}</h2>
              <button type="button" onClick={() => setForm(null)} aria-label="Close"><X width={18} height={18} /></button>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2"><label className="field-label">Name</label><input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="field-input" /></div>
              <div className="sm:col-span-2"><label className="field-label">Description</label><textarea required rows={3} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="field-input" /></div>
              <div><label className="field-label">Brand</label><select value={form.brand} onChange={(e) => setForm({ ...form, brand: e.target.value })} className="field-input">{brands.map((b) => <option key={b._id} value={b._id}>{b.name}</option>)}</select></div>
              <div><label className="field-label">Category</label><select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className="field-input">{categories.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}</select></div>
              <div><label className="field-label">Gender</label><select value={form.gender} onChange={(e) => setForm({ ...form, gender: e.target.value })} className="field-input">{['men', 'women', 'kids', 'unisex'].map((g) => <option key={g} value={g}>{g}</option>)}</select></div>
              <div><label className="field-label">Price (USD)</label><input type="number" step="0.01" required value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} className="field-input" /></div>
              <div><label className="field-label">Discount price (optional)</label><input type="number" step="0.01" value={form.discountPrice || ''} onChange={(e) => setForm({ ...form, discountPrice: e.target.value })} className="field-input" /></div>
              <div><label className="field-label">Colours (Name:#hex, comma separated)</label><input value={form.colors} onChange={(e) => setForm({ ...form, colors: e.target.value })} className="field-input" /></div>
              <div className="sm:col-span-2">
                <label className="field-label">Images</label>
                <input value={form.images} onChange={(e) => setForm({ ...form, images: e.target.value })} placeholder="/images/products/name-0.png, https://…" className="field-input" />
                <div className="mt-2"><Uploader folder="products" onUploaded={(urls) => setForm((f) => ({ ...f, images: [f.images, ...urls].filter(Boolean).join(', ') }))} /></div>
              </div>
              <div className="sm:col-span-2"><label className="field-label">3D model (.glb URL, optional)</label>
                <input value={form.modelUrl || ''} onChange={(e) => setForm({ ...form, modelUrl: e.target.value })} placeholder="https://…/shoe.glb" className="field-input" />
                <div className="mt-2"><Uploader folder="models" multiple={false} onUploaded={(urls) => setForm((f) => ({ ...f, modelUrl: urls[0] }))} /></div>
              </div>
              <div className="sm:col-span-2"><label className="field-label">Sizes (comma separated)</label><input value={form.sizes} onChange={(e) => setForm({ ...form, sizes: e.target.value })} className="field-input" /></div>
              <div className="sm:col-span-2"><label className="field-label">Image URLs (comma separated)</label><input value={form.images} onChange={(e) => setForm({ ...form, images: e.target.value })} className="field-input" placeholder="/images/products/velocity-01.png" /></div>
              <label className="flex items-center gap-2 text-sm text-white/70"><input type="checkbox" checked={form.featured} onChange={(e) => setForm({ ...form, featured: e.target.checked })} className="accent-accent" /> Featured</label>
              <label className="flex items-center gap-2 text-sm text-white/70"><input type="checkbox" checked={form.active} onChange={(e) => setForm({ ...form, active: e.target.checked })} className="accent-accent" /> Active</label>
            </div>
            <p className="text-[11px] text-white/40">Stock is managed per colour and size in Inventory. New colours and sizes get a zero-stock variant each.</p>
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setForm(null)} className="btn-ghost">Cancel</button>
              <button type="submit" className="btn-primary">Save product</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
