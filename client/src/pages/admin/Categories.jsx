import { useEffect, useState } from 'react';
import { Plus } from 'lucide-react';
import { categories as fetchCategories, createCategory, createBrand, brands as fetchBrands } from '../../services/admin.js';
import { Loading, Panel, Table } from '../../components/admin/AdminUI.jsx';
import { useToast } from '../../context/ToastContext.jsx';

export default function AdminCategories() {
  const [categories, setCategories] = useState(null);
  const [brands, setBrands] = useState([]);
  const [cat, setCat] = useState({ name: '', description: '', kind: 'sport' });
  const [brand, setBrand] = useState({ name: '', description: '' });
  const toast = useToast();

  const load = () => {
    fetchCategories().then((res) => setCategories(res.data.categories)).catch(() => setCategories([]));
    fetchBrands().then((res) => setBrands(res.data.brands)).catch(() => {});
  };
  useEffect(load, []);

  const addCat = async (e) => {
    e.preventDefault();
    try { await createCategory(cat); toast.success('Category created.'); setCat({ name: '', description: '', kind: 'sport' }); load(); } catch (err) { toast.error(err.message); }
  };
  const addBrand = async (e) => {
    e.preventDefault();
    try { await createBrand(brand); toast.success('Brand created.'); setBrand({ name: '', description: '' }); load(); } catch (err) { toast.error(err.message); }
  };

  if (!categories) return <Loading />;

  return (
    <div className="space-y-6">
      <header>
        <p className="text-[11px] uppercase tracking-[0.18em] text-accent">Catalogue</p>
        <h1 className="mt-1 font-display text-3xl">Categories &amp; brands</h1>
      </header>

      <div className="grid gap-6 xl:grid-cols-2">
        <Panel title={`Categories (${categories.length})`}>
          <Table head={['Name', 'Slug', 'Kind']}>
            {categories.map((c) => (
              <tr key={c._id}><td className="px-4 py-3">{c.name}</td><td className="px-4 py-3 text-xs text-white/40">{c.slug}</td><td className="px-4 py-3 text-xs">{c.kind}</td></tr>
            ))}
          </Table>
          <form onSubmit={addCat} className="space-y-3 border-t border-white/10 p-5">
            <div className="grid gap-3 sm:grid-cols-2">
              <input required value={cat.name} onChange={(e) => setCat({ ...cat, name: e.target.value })} placeholder="Category name" className="field-input" />
              <select value={cat.kind} onChange={(e) => setCat({ ...cat, kind: e.target.value })} className="field-input">
                <option value="sport">Sport</option><option value="lifestyle">Lifestyle</option><option value="collection">Collection</option>
              </select>
            </div>
            <input value={cat.description} onChange={(e) => setCat({ ...cat, description: e.target.value })} placeholder="Short description" className="field-input" />
            <button type="submit" className="btn-primary"><Plus width={14} height={14} /> Add category</button>
          </form>
        </Panel>

        <Panel title={`Brands (${brands.length})`}>
          <Table head={['Name', 'Slug']}>
            {brands.map((b) => (
              <tr key={b._id}><td className="px-4 py-3">{b.name}</td><td className="px-4 py-3 text-xs text-white/40">{b.slug}</td></tr>
            ))}
          </Table>
          <form onSubmit={addBrand} className="space-y-3 border-t border-white/10 p-5">
            <input required value={brand.name} onChange={(e) => setBrand({ ...brand, name: e.target.value })} placeholder="Brand name" className="field-input" />
            <input value={brand.description} onChange={(e) => setBrand({ ...brand, description: e.target.value })} placeholder="Short description" className="field-input" />
            <button type="submit" className="btn-primary"><Plus width={14} height={14} /> Add brand</button>
          </form>
        </Panel>
      </div>
    </div>
  );
}
