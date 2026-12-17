import { AnimatePresence, motion } from 'framer-motion';
import { Search, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { suggest } from '../services/catalog.js';
import { money } from '../services/api.js';

export default function SearchOverlay({ open, onClose }) {
  const [term, setTerm] = useState('');
  const [results, setResults] = useState({ products: [], categories: [] });
  const [busy, setBusy] = useState(false);
  const inputRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    if (open) setTimeout(() => inputRef.current?.focus(), 60);
    else setTerm('');
  }, [open]);

  useEffect(() => {
    if (term.trim().length < 2) { setResults({ products: [], categories: [] }); return undefined; }
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      setBusy(true);
      try {
        const res = await suggest(term.trim(), controller.signal);
        setResults(res.data.suggestions || { products: [], categories: [] });
      } catch { /* aborted or offline */ } finally { setBusy(false); }
    }, 220);
    return () => { clearTimeout(timer); controller.abort(); };
  }, [term]);

  useEffect(() => {
    const onKey = (e) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const submit = (e) => {
    e.preventDefault();
    if (!term.trim()) return;
    onClose();
    navigate(`/search?q=${encodeURIComponent(term.trim())}`);
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-[100] bg-ink-950/95 backdrop-blur-md"
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
        >
          <div className="shell pt-24">
            <div className="flex items-center justify-between">
              <span className="eyebrow">Search RUNNER</span>
              <button type="button" onClick={onClose} aria-label="Close search" className="rounded-full border border-white/15 p-2 hover:border-accent hover:text-accent">
                <X width={18} height={18} />
              </button>
            </div>
            <form onSubmit={submit} className="mt-6 flex items-center gap-3 border-b border-white/15 pb-4">
              <Search width={22} height={22} className="text-accent" />
              <input
                ref={inputRef}
                value={term}
                onChange={(e) => setTerm(e.target.value)}
                placeholder="Search shoes, colours, categories"
                className="w-full bg-transparent font-display text-2xl outline-none placeholder:text-white/25"
                aria-label="Search products"
              />
            </form>

            <div className="mt-8 grid gap-8 md:grid-cols-2">
              <div>
                <p className="mb-3 text-[11px] uppercase tracking-[0.18em] text-white/40">Products</p>
                {busy && <p className="text-sm text-white/40">Searching…</p>}
                {!busy && results.products.length === 0 && term.length > 1 && (
                  <p className="text-sm text-white/40">Nothing matched that.</p>
                )}
                <ul className="space-y-2">
                  {results.products.map((p) => (
                    <li key={p._id}>
                      <button
                        type="button"
                        onClick={() => { onClose(); navigate(`/product/${p.slug}`); }}
                        className="flex w-full items-center gap-3 rounded-xl border border-transparent p-2 text-left transition-colors hover:border-white/10 hover:bg-ink-800"
                      >
                        {p.images?.[0] && <img src={p.images[0]} alt="" className="h-12 w-14 rounded-lg object-cover" />}
                        <span className="flex-1">
                          <span className="block text-sm">{p.name}</span>
                          <span className="text-xs text-white/50">{money(p.discountPrice || p.price)}</span>
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <p className="mb-3 text-[11px] uppercase tracking-[0.18em] text-white/40">Categories</p>
                <ul className="space-y-2">
                  {results.categories.map((c) => (
                    <li key={c._id}>
                      <button
                        type="button"
                        onClick={() => { onClose(); navigate(`/shop?category=${c.slug}`); }}
                        className="w-full rounded-xl border border-transparent p-2 text-left text-sm transition-colors hover:border-white/10 hover:bg-ink-800"
                      >
                        {c.name}
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
