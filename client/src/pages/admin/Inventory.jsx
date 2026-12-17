import { useEffect, useState } from 'react';
import { inventory as fetchInventory, updateStock } from '../../services/admin.js';
import { Loading, Panel } from '../../components/admin/AdminUI.jsx';
import { useToast } from '../../context/ToastContext.jsx';

export default function AdminInventory() {
  const [data, setData] = useState(null);
  const [open, setOpen] = useState(null);
  const toast = useToast();

  const load = () => fetchInventory().then((res) => setData(res.data)).catch(() => setData({ products: [], lowStock: [] }));
  useEffect(load, []);

  const save = async (productId, variantId, stock) => {
    try { await updateStock({ productId, variantId, stock: Number(stock) }); toast.success('Stock updated.'); load(); } catch (err) { toast.error(err.message); }
  };

  if (!data) return <Loading />;

  return (
    <div className="space-y-5">
      <header>
        <p className="text-[11px] uppercase tracking-[0.18em] text-accent">Inventory</p>
        <h1 className="mt-1 font-display text-3xl">{data.lowStock.length} products running low</h1>
      </header>

      <Panel title="Stock by colour and size">
        <div className="divide-y divide-white/5">
          {data.products.map((p) => (
            <div key={p._id}>
              <button type="button" onClick={() => setOpen(open === p._id ? null : p._id)} className="flex w-full items-center justify-between px-5 py-3 text-left hover:bg-white/5">
                <span>{p.name}</span>
                <span className={`text-xs ${p.variants.some((v) => v.stock <= 2) ? 'text-accent' : 'text-white/40'}`}>
                  {p.variants.reduce((n, v) => n + v.stock, 0)} in stock
                </span>
              </button>
              {open === p._id && (
                <div className="grid gap-2 px-5 pb-4 sm:grid-cols-2 lg:grid-cols-4">
                  {p.variants.map((v) => (
                    <label key={v._id} className="flex items-center justify-between gap-2 rounded-xl border border-white/10 px-3 py-2 text-xs">
                      <span className="text-white/60">{v.color} · {v.size}</span>
                      <input
                        type="number" min="0" defaultValue={v.stock}
                        onBlur={(e) => { if (Number(e.target.value) !== v.stock) save(p._id, v._id, e.target.value); }}
                        className="w-16 rounded-md border border-white/15 bg-ink-800 px-2 py-1 text-right"
                        aria-label={`Stock for ${p.name} ${v.color} ${v.size}`}
                      />
                    </label>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      </Panel>
    </div>
  );
}
