import { AnimatePresence, motion } from 'framer-motion';
import { ShoppingBag, X } from 'lucide-react';
import { useState } from 'react';
import { createPortal } from 'react-dom';
import { Link } from 'react-router-dom';
import { money } from '../services/api.js';
import { useCart } from '../context/CartContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import StarRating from './StarRating.jsx';

/** Fast look at a pair without leaving the grid: colours, sizes, add to cart. */
export default function QuickView({ product, open, onClose }) {
  const { add } = useCart();
  const toast = useToast();
  const [color, setColor] = useState(product?.colors?.[0]?.name || null);
  const [size, setSize] = useState(null);
  const [busy, setBusy] = useState(false);

  if (!product) return null;
  const sizes = [...new Set(product.variants?.filter((v) => !color || v.color === color).map((v) => v.size) || [])]
    .sort((a, b) => Number(a) - Number(b));
  const stockFor = (s) => product.variants?.find((v) => v.color === color && v.size === s)?.stock ?? 0;

  const submit = async () => {
    if (!size) return toast.error('Pick a size first.');
    setBusy(true);
    try {
      await add(product, color, size, 1);
      toast.success(`${product.name} added to your cart.`);
      onClose();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setBusy(false);
    }
  };

  // Portalled to the body: the card carries a transform for its tilt effect, and a
  // transformed ancestor would otherwise trap the fixed overlay inside the card.
  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-[70] grid place-items-center bg-ink-950/80 p-4 backdrop-blur"
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
          onClick={onClose}
        >
          <motion.div
            className="w-full max-w-3xl overflow-hidden rounded-3xl border border-white/10 bg-ink-900"
            initial={{ y: 20, scale: 0.98 }} animate={{ y: 0, scale: 1 }} exit={{ y: 10, opacity: 0 }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between border-b border-white/10 px-5 py-3">
              <p className="text-[11px] uppercase tracking-[0.18em] text-accent">Quick view</p>
              <button type="button" onClick={onClose} aria-label="Close quick view" className="text-white/50 hover:text-white"><X width={18} height={18} /></button>
            </div>
            <div className="grid gap-6 p-5 sm:grid-cols-2">
              <div className="overflow-hidden rounded-2xl bg-ink-950">
                <img src={product.colors?.find((c) => c.name === color)?.image || product.images?.[0]} alt={product.name} className="aspect-square w-full object-cover" />
              </div>
              <div className="space-y-4">
                <div>
                  <p className="text-[11px] uppercase tracking-[0.16em] text-white/40">{product.brand?.name} · {product.category?.name}</p>
                  <h2 className="mt-1 font-display text-2xl">{product.name}</h2>
                  <div className="mt-2 flex items-center gap-3">
                    <StarRating value={product.rating} count={product.numReviews} />
                    <span className="font-semibold">{money(product.discountPrice || product.price)}</span>
                    {product.discountPrice && <span className="text-sm text-white/35 line-through">{money(product.price)}</span>}
                  </div>
                </div>

                <div>
                  <p className="mb-2 text-[11px] uppercase tracking-[0.16em] text-white/40">Colour · {color}</p>
                  <div className="flex gap-2">
                    {product.colors?.map((c) => (
                      <button key={c.name} type="button" onClick={() => { setColor(c.name); setSize(null); }}
                        aria-label={c.name}
                        className={`h-7 w-7 rounded-full border-2 ${color === c.name ? 'border-accent' : 'border-white/20'}`}
                        style={{ backgroundColor: c.hex }} />
                    ))}
                  </div>
                </div>

                <div>
                  <p className="mb-2 text-[11px] uppercase tracking-[0.16em] text-white/40">Size (EU)</p>
                  <div className="flex flex-wrap gap-2">
                    {sizes.map((s) => {
                      const stock = stockFor(s);
                      return (
                        <button key={s} type="button" disabled={stock === 0} onClick={() => setSize(s)}
                          className={`rounded-lg border px-3 py-1.5 text-sm ${size === s ? 'border-accent text-accent' : 'border-white/15 text-white/70'} ${stock === 0 ? 'cursor-not-allowed opacity-30 line-through' : ''}`}>
                          {s}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="flex flex-wrap gap-3">
                  <button type="button" onClick={submit} disabled={busy} className="btn-primary">
                    <ShoppingBag width={15} height={15} /> {busy ? 'Adding…' : 'Add to cart'}
                  </button>
                  <Link to={`/product/${product.slug}`} onClick={onClose} className="btn-ghost">Full details</Link>
                </div>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body
  );
}
