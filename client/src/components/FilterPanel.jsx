import { X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { getBrands, getFacets } from '../services/catalog.js';
import { money } from '../services/api.js';

const SORTS = [
  { value: 'featured', label: 'Featured' },
  { value: 'newest', label: 'Newest' },
  { value: 'price-asc', label: 'Price: low to high' },
  { value: 'price-desc', label: 'Price: high to low' },
  { value: 'best-selling', label: 'Best selling' },
  { value: 'rating', label: 'Highest rated' },
];

export default function FilterPanel({ filters, setFilter, clearAll, resultCount, sort, setSort }) {
  const [facets, setFacets] = useState({ colors: [], sizes: [], price: { min: 0, max: 0 } });
  const [brands, setBrands] = useState([]);

  useEffect(() => {
    getFacets().then((res) => setFacets(res.data)).catch(() => {});
    getBrands().then((res) => setBrands(res.data.brands)).catch(() => {});
  }, []);

  const active = Object.entries(filters).filter(([, v]) => v && v !== 'all');

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <p className="text-sm text-white/60">{resultCount} styles</p>
        <select value={sort} onChange={(e) => setSort(e.target.value)} aria-label="Sort products" className="rounded-full border border-white/15 bg-ink-800 px-3 py-2 text-xs">
          {SORTS.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
        </select>
      </div>

      {active.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {active.map(([key, value]) => (
            <button key={key} type="button" onClick={() => setFilter(key, 'all')} className="inline-flex items-center gap-1.5 rounded-full bg-accent/15 px-3 py-1.5 text-[11px] uppercase tracking-wider text-accent">
              {key}: {value} <X width={12} height={12} />
            </button>
          ))}
          <button type="button" onClick={clearAll} className="text-[11px] uppercase tracking-wider text-white/40 hover:text-white">Clear all</button>
        </div>
      )}

      <fieldset>
        <legend className="mb-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-white/40">Gender</legend>
        <div className="flex flex-wrap gap-2">
          {['all', 'men', 'women', 'kids', 'unisex'].map((g) => (
            <button key={g} type="button" onClick={() => setFilter('gender', g)} aria-pressed={filters.gender === g}
              className={`rounded-full border px-3 py-1.5 text-xs capitalize ${filters.gender === g ? 'border-accent bg-accent text-ink-950' : 'border-white/15 text-white/70 hover:border-white/40'}`}>
              {g}
            </button>
          ))}
        </div>
      </fieldset>

      <fieldset>
        <legend className="mb-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-white/40">Size (EU)</legend>
        <div className="flex flex-wrap gap-2">
          {facets.sizes.map((s) => (
            <button key={s._id} type="button" onClick={() => setFilter('size', filters.size === s._id ? 'all' : s._id)} aria-pressed={filters.size === s._id}
              className={`min-w-10 rounded-lg border px-2 py-1.5 text-xs ${filters.size === s._id ? 'border-accent bg-accent text-ink-950' : 'border-white/15 text-white/70 hover:border-white/40'}`}>
              {s._id}
            </button>
          ))}
        </div>
      </fieldset>

      <fieldset>
        <legend className="mb-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-white/40">Colour</legend>
        <div className="flex flex-wrap gap-2">
          {facets.colors.map((c) => (
            <button key={c._id} type="button" onClick={() => setFilter('color', filters.color === c._id ? 'all' : c._id)} aria-pressed={filters.color === c._id} title={c._id}
              className={`h-8 w-8 rounded-full border ${filters.color === c._id ? 'border-accent ring-2 ring-accent/40' : 'border-white/20'}`} style={{ background: c.hex }} />
          ))}
        </div>
      </fieldset>

      <fieldset>
        <legend className="mb-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-white/40">Price</legend>
        <div className="flex items-center gap-2">
          <input type="number" placeholder="Min" value={filters.minPrice || ''} onChange={(e) => setFilter('minPrice', e.target.value)} className="field-input py-2 text-xs" aria-label="Minimum price" />
          <span className="text-white/30">–</span>
          <input type="number" placeholder="Max" value={filters.maxPrice || ''} onChange={(e) => setFilter('maxPrice', e.target.value)} className="field-input py-2 text-xs" aria-label="Maximum price" />
        </div>
        <p className="mt-1 text-[11px] text-white/30">Store range {money(facets.price.min)} – {money(facets.price.max)}</p>
      </fieldset>

      {brands.length > 0 && (
        <fieldset>
          <legend className="mb-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-white/40">Brand</legend>
          <div className="flex flex-wrap gap-2">
            {brands.map((b) => (
              <button key={b._id} type="button" onClick={() => setFilter('brand', filters.brand === b._id ? 'all' : b._id)} aria-pressed={filters.brand === b._id}
                className={`rounded-full border px-3 py-1.5 text-xs ${filters.brand === b._id ? 'border-accent bg-accent text-ink-950' : 'border-white/15 text-white/70 hover:border-white/40'}`}>
                {b.name}
              </button>
            ))}
          </div>
        </fieldset>
      )}

      <fieldset className="space-y-2">
        <legend className="mb-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-white/40">More</legend>
        <label className="flex items-center gap-2 text-sm text-white/70">
          <input type="checkbox" checked={filters.available === 'in-stock'} onChange={(e) => setFilter('available', e.target.checked ? 'in-stock' : 'all')} className="accent-accent" />
          In stock only
        </label>
        <label className="flex items-center gap-2 text-sm text-white/70">
          <input type="checkbox" checked={filters.onSale === 'true'} onChange={(e) => setFilter('onSale', e.target.checked ? 'true' : 'all')} className="accent-accent" />
          On sale
        </label>
      </fieldset>
    </div>
  );
}
