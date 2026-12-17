import { AnimatePresence, motion } from 'framer-motion';
import { Minus, Plus, ShoppingBag, X } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext.jsx';
import { money } from '../services/api.js';

export default function CartDrawer() {
  const { items, open, setOpen, updateQty, remove, subtotal, count } = useCart();

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            className="fixed inset-0 z-[95] bg-black/70 backdrop-blur-sm"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            onClick={() => setOpen(false)}
          />
          <motion.aside
            className="fixed inset-y-0 right-0 z-[96] flex w-full max-w-md flex-col border-l border-white/10 bg-ink-900"
            initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }}
            transition={{ type: 'spring', stiffness: 320, damping: 34 }}
            role="dialog" aria-label="Shopping bag"
          >
            <header className="flex items-center justify-between border-b border-white/10 px-5 py-4">
              <h2 className="font-display text-lg">Your bag ({count})</h2>
              <button type="button" onClick={() => setOpen(false)} aria-label="Close bag" className="rounded-full border border-white/15 p-2 hover:border-accent hover:text-accent">
                <X width={16} height={16} />
              </button>
            </header>

            <div className="flex-1 space-y-4 overflow-y-auto px-5 py-4">
              {items.length === 0 && (
                <div className="grid place-items-center gap-4 py-16 text-center">
                  <ShoppingBag className="text-white/30" width={34} height={34} />
                  <p className="text-sm text-white/50">Your bag is empty.</p>
                  <Link to="/shop" onClick={() => setOpen(false)} className="btn-primary">Shop the collection</Link>
                </div>
              )}
              {items.map((item) => (
                <motion.div key={item.id || `${item.productId}-${item.color}-${item.size}`} layout className="flex gap-3 border-b border-white/5 pb-4">
                  {item.image && <img src={item.image} alt="" className="h-20 w-24 rounded-lg object-cover" />}
                  <div className="flex-1">
                    <Link to={`/product/${item.slug}`} onClick={() => setOpen(false)} className="text-sm font-medium hover:text-accent">{item.name}</Link>
                    <p className="text-xs text-white/50">{item.color} · Size {item.size}</p>
                    <div className="mt-2 inline-flex items-center rounded-full border border-white/15">
                      <button type="button" onClick={() => updateQty(item, Math.max(0, item.qty - 1))} aria-label="Fewer" className="px-2 py-1 text-white/60 hover:text-accent"><Minus width={13} height={13} /></button>
                      <span className="min-w-7 text-center text-sm">{item.qty}</span>
                      <button type="button" onClick={() => updateQty(item, Math.min(10, item.qty + 1))} aria-label="More" className="px-2 py-1 text-white/60 hover:text-accent"><Plus width={13} height={13} /></button>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-display">{money(item.price * item.qty)}</p>
                    <button type="button" onClick={() => remove(item)} className="mt-2 text-[11px] uppercase tracking-wider text-white/40 hover:text-red-400">Remove</button>
                  </div>
                </motion.div>
              ))}
            </div>

            {items.length > 0 && (
              <footer className="space-y-3 border-t border-white/10 bg-ink-800 px-5 py-4">
                <div className="flex justify-between text-sm text-white/70"><span>Subtotal</span><span>{money(subtotal)}</span></div>
                <p className="text-xs text-white/40">Shipping and discounts are calculated at checkout.</p>
                <Link to="/checkout" onClick={() => setOpen(false)} className="btn-primary w-full">Checkout</Link>
              </footer>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
