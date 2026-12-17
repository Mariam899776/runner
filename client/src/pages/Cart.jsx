import { ArrowRight, ShoppingBag, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext.jsx';
import { money } from '../services/api.js';
import { validateCoupon } from '../services/catalog.js';
import { useToast } from '../context/ToastContext.jsx';

const FREE_OVER = 15000;
const SHIPPING = 599;

export default function Cart() {
  const { items, subtotal, updateQty, remove, coupon, setCoupon } = useCart();
  const [code, setCode] = useState('');
  const [busy, setBusy] = useState(false);
  const toast = useToast();

  const discount = coupon ? Math.min(coupon.discount, subtotal) : 0;
  const shipping = subtotal - discount >= FREE_OVER || subtotal === 0 ? 0 : SHIPPING;
  const total = Math.max(0, subtotal - discount + shipping);

  const applyCode = async () => {
    if (!code.trim()) return;
    setBusy(true);
    try {
      const res = await validateCoupon(code.trim(), subtotal);
      setCoupon(res.data);
      toast.success(`Code ${res.data.code} applied.`);
      setCode('');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setBusy(false);
    }
  };

  if (items.length === 0) {
    return (
      <div className="shell grid place-items-center gap-5 py-32 text-center">
        <ShoppingBag width={40} height={40} className="text-white/25" />
        <h1 className="font-display text-3xl">Your bag is empty.</h1>
        <p className="max-w-sm text-sm text-white/50">Nothing in here yet. The new season just landed and the good sizes go first.</p>
        <Link to="/shop" className="btn-primary">Shop the collection <ArrowRight width={16} height={16} /></Link>
      </div>
    );
  }

  return (
    <div className="shell py-12">
      <h1 className="font-display text-4xl">Your bag</h1>
      <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_360px]">
        <div className="space-y-4">
          {items.map((item) => (
            <div key={item.id || `${item.productId}-${item.color}-${item.size}`} className="flex flex-wrap items-center gap-4 rounded-2xl border border-white/10 bg-ink-900 p-4">
              {item.image && <img src={item.image} alt="" className="h-24 w-28 rounded-xl object-cover" />}
              <div className="min-w-40 flex-1">
                <Link to={`/product/${item.slug}`} className="font-display text-lg hover:text-accent">{item.name}</Link>
                <p className="text-xs text-white/50">{item.color} · Size {item.size}</p>
                <p className="mt-1 text-xs text-white/40">{item.stock > 0 ? `${item.stock} in stock` : 'Out of stock'}</p>
              </div>
              <div className="inline-flex items-center rounded-full border border-white/15">
                <button type="button" onClick={() => updateQty(item, Math.max(0, item.qty - 1))} className="px-3 py-2 text-white/60" aria-label="Fewer">−</button>
                <span className="min-w-8 text-center text-sm">{item.qty}</span>
                <button type="button" onClick={() => updateQty(item, Math.min(10, item.qty + 1))} className="px-3 py-2 text-white/60" aria-label="More">+</button>
              </div>
              <p className="w-24 text-right font-display">{money(item.price * item.qty)}</p>
              <button type="button" onClick={() => remove(item)} aria-label="Remove item" className="text-white/30 hover:text-red-400"><Trash2 width={17} height={17} /></button>
            </div>
          ))}
        </div>

        <aside className="h-fit space-y-4 rounded-2xl border border-white/10 bg-ink-900 p-6">
          <h2 className="font-display text-lg">Summary</h2>
          <div className="space-y-2 text-sm text-white/60">
            <div className="flex justify-between"><span>Subtotal</span><span>{money(subtotal)}</span></div>
            {discount > 0 && <div className="flex justify-between text-emerald-400"><span>Discount {coupon?.code}</span><span>−{money(discount)}</span></div>}
            <div className="flex justify-between"><span>Shipping</span><span>{shipping === 0 ? 'Free' : money(shipping)}</span></div>
            <div className="flex justify-between border-t border-white/10 pt-3 text-base text-white"><span>Total</span><span className="font-display">{money(total)}</span></div>
          </div>

          <div className="flex gap-2">
            <input value={code} onChange={(e) => setCode(e.target.value)} placeholder="Discount code" aria-label="Discount code" className="field-input" />
            <button type="button" onClick={applyCode} disabled={busy} className="btn-ghost px-4">{busy ? '…' : 'Apply'}</button>
          </div>
          {coupon && (
            <button type="button" onClick={() => setCoupon(null)} className="text-[11px] uppercase tracking-wider text-white/40 hover:text-red-400">Remove {coupon.code}</button>
          )}

          <Link to="/checkout" className="btn-primary w-full">Checkout <ArrowRight width={16} height={16} /></Link>
          <Link to="/shop" className="block text-center text-xs uppercase tracking-wider text-white/40 hover:text-white">Continue shopping</Link>
        </aside>
      </div>
    </div>
  );
}
