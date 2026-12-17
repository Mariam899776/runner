import { useCallback, useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Filter, X } from 'lucide-react';
import { getCategories, listProducts } from '../services/catalog.js';
import ProductCard from '../components/ProductCard.jsx';
import FilterPanel from '../components/FilterPanel.jsx';
import { GridSkeleton } from '../components/Skeletons.jsx';
import { useCart } from '../context/CartContext.jsx';
import { useToast } from '../context/ToastContext.jsx';

const FILTER_KEYS = ['category', 'gender', 'brand', 'color', 'size', 'minPrice', 'maxPrice', 'available', 'onSale', 'rating'];

export default function Shop() {
  const [params, setParams] = useSearchParams();
  const [data, setData] = useState(null);
  const [meta, setMeta] = useState({ page: 1, pages: 1, total: 0 });
  const [categories, setCategories] = useState([]);
  const [drawer, setDrawer] = useState(false);
  const { add } = useCart();
  const toast = useToast();

  const filters = useMemo(() => {
    const out = {};
    FILTER_KEYS.forEach((key) => { if (params.get(key)) out[key] = params.get(key); });
    return out;
  }, [params]);
  const sort = params.get('sort') || 'featured';
  const page = Number(params.get('page') || 1);

  const setFilter = useCallback((key, value) => {
    const next = new URLSearchParams(params);
    if (!value || value === 'all') next.delete(key); else next.set(key, value);
    next.delete('page');
    setParams(next, { replace: true });
  }, [params, setParams]);

  const clearAll = () => {
    const next = new URLSearchParams();
    if (sort !== 'featured') next.set('sort', sort);
    setParams(next, { replace: true });
  };

  useEffect(() => { getCategories().then((res) => setCategories(res.data.categories)).catch(() => {}); }, []);

  useEffect(() => {
    let alive = true;
    setData(null);
    listProducts({ ...filters, sort, page, limit: 12 })
      .then((res) => {
        if (!alive) return;
        setData(res.data);
        setMeta(res.meta);
      })
      .catch(() => { if (alive) setData([]); });
    return () => { alive = false; };
  }, [JSON.stringify(filters), sort, page]);

  const quickAdd = async (product) => {
    const color = product.colors?.[0]?.name;
    const size = product.variants?.find((v) => v.stock > 0)?.size;
    if (!size) { toast.error('That shoe is sold out.'); return; }
    await add(product, color, size, 1);
  };

  const activeCategory = filters.category;

  return (
    <div className="shell py-12">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow">Shop all</p>
          <h1 className="mt-2 font-display text-4xl md:text-5xl">Every pair we make.</h1>
          <p className="mt-2 text-sm text-white/50">{meta.total} styles · filters update the URL so you can share them</p>
        </div>
        <button type="button" onClick={() => setDrawer(true)} className="btn-ghost lg:hidden"><Filter width={16} height={16} /> Filters</button>
      </header>

      <div className="mt-8 flex flex-wrap gap-2">
        <button type="button" onClick={() => setFilter('category', 'all')} aria-pressed={!activeCategory}
          className={`rounded-full border px-4 py-2 text-xs uppercase tracking-wider ${!activeCategory ? 'border-accent bg-accent text-ink-950' : 'border-white/15 text-white/70 hover:border-white/40'}`}>
          All
        </button>
        {categories.filter((c) => (c.productCount ?? 1) > 0).map((c) => (
          <button key={c._id} type="button" onClick={() => setFilter('category', c.slug)} aria-pressed={activeCategory === c.slug}
            className={`rounded-full border px-4 py-2 text-xs uppercase tracking-wider ${activeCategory === c.slug ? 'border-accent bg-accent text-ink-950' : 'border-white/15 text-white/70 hover:border-white/40'}`}>
            {c.name} <span className="opacity-50">({c.productCount})</span>
          </button>
        ))}
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-[260px_1fr]">
        <aside className="hidden lg:block">
          <FilterPanel filters={filters} setFilter={setFilter} clearAll={clearAll} resultCount={meta.total} sort={sort} setSort={(v) => setFilter('sort', v)} />
        </aside>

        <div>
          {data === null && <GridSkeleton count={9} />}
          {data?.length === 0 && (
            <div className="grid place-items-center gap-4 rounded-2xl border border-white/10 py-24 text-center">
              <p className="font-display text-xl">Nothing matched those filters.</p>
              <p className="text-sm text-white/50">Try clearing a filter or searching for something else.</p>
              <button type="button" onClick={clearAll} className="btn-primary">Clear all filters</button>
            </div>
          )}
          {data?.length > 0 && (
            <>
              <div className="grid grid-cols-2 gap-4 md:grid-cols-3">
                {data.map((product, i) => <ProductCard key={product._id} product={product} index={i} onQuickAdd={quickAdd} />)}
              </div>
              {meta.pages > 1 && (
                <nav className="mt-10 flex items-center justify-center gap-2" aria-label="Pagination">
                  {Array.from({ length: meta.pages }).map((_, i) => (
                    <button key={i} type="button" onClick={() => setFilter('page', i + 1)} aria-current={meta.page === i + 1 ? 'page' : undefined}
                      className={`h-9 w-9 rounded-full border text-sm ${meta.page === i + 1 ? 'border-accent bg-accent text-ink-950' : 'border-white/15 text-white/60 hover:border-white/40'}`}>
                      {i + 1}
                    </button>
                  ))}
                </nav>
              )}
            </>
          )}
        </div>
      </div>

      {drawer && (
        <div className="fixed inset-0 z-[95] flex lg:hidden">
          <div className="absolute inset-0 bg-black/70" onClick={() => setDrawer(false)} />
          <div className="relative ml-auto h-full w-80 overflow-y-auto bg-ink-900 p-5">
            <div className="mb-4 flex items-center justify-between">
              <p className="font-display text-lg">Filters</p>
              <button type="button" onClick={() => setDrawer(false)} aria-label="Close filters"><X width={18} height={18} /></button>
            </div>
            <FilterPanel filters={filters} setFilter={setFilter} clearAll={clearAll} resultCount={meta.total} sort={sort} setSort={(v) => setFilter('sort', v)} />
          </div>
        </div>
      )}
    </div>
  );
}
