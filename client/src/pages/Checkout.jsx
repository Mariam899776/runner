import { motion } from 'framer-motion';
import { ArrowLeft, ArrowRight, Check, CreditCard, Lock, Truck } from 'lucide-react';
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { money } from '../services/api.js';
import { placeOrder } from '../services/account.js';
import { validateCoupon } from '../services/catalog.js';

const STEPS = ['Information', 'Shipping', 'Delivery', 'Payment', 'Review'];
const FREE_OVER = 15000;

export default function Checkout() {
  const { items, subtotal, coupon, setCoupon, clear } = useCart();
  const { user } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  const [step, setStep] = useState(0);
  const [busy, setBusy] = useState(false);
  const [code, setCode] = useState('');
  const [errors, setErrors] = useState({});
  const [form, setForm] = useState({
    name: user?.name || '',
    email: user?.email || '',
    phone: user?.phone || '',
    country: 'Egypt',
    city: '',
    area: '',
    address: '',
    building: '',
    apartment: '',
    instructions: '',
    deliveryMethod: 'standard',
    paymentMethod: 'cod',
    saveAddress: true,
  });

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));
  const discount = coupon ? Math.min(coupon.discount, subtotal) : 0;
  const shippingFee = form.deliveryMethod === 'express' ? 1499 : (subtotal - discount >= FREE_OVER ? 0 : 599);
  const total = Math.max(0, subtotal - discount + shippingFee);

  if (items.length === 0) {
    return (
      <div className="shell grid place-items-center gap-4 py-32 text-center">
        <h1 className="font-display text-3xl">Nothing to check out.</h1>
        <Link to="/shop" className="btn-primary">Find a pair</Link>
      </div>
    );
  }

  const validateStep = () => {
    const e = {};
    if (step === 0) {
      if (form.name.trim().length < 2) e.name = 'Enter your full name.';
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(form.email)) e.email = 'Enter a valid email.';
      if (form.phone.trim().length < 6) e.phone = 'Enter a phone number.';
    }
    if (step === 1) {
      if (form.city.trim().length < 2) e.city = 'Enter your city.';
      if (form.address.trim().length < 5) e.address = 'Enter your street address.';
    }
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const next = () => { if (validateStep()) setStep((s) => Math.min(STEPS.length - 1, s + 1)); };
  const back = () => setStep((s) => Math.max(0, s - 1));

  const applyCode = async () => {
    try {
      const res = await validateCoupon(code.trim(), subtotal);
      setCoupon(res.data);
      toast.success('Code applied.');
      setCode('');
    } catch (err) { toast.error(err.message); }
  };

  const submit = async () => {
    setBusy(true);
    try {
      const res = await placeOrder({
        items: items.map((i) => ({ productId: i.productId, color: i.color, size: i.size, qty: i.qty })),
        customer: { name: form.name, email: form.email, phone: form.phone },
        shippingAddress: {
          country: form.country, city: form.city, area: form.area, address: form.address,
          building: form.building, apartment: form.apartment, instructions: form.instructions,
        },
        deliveryMethod: form.deliveryMethod,
        paymentMethod: form.paymentMethod,
        couponCode: coupon?.code || '',
        saveAddress: form.saveAddress,
      });
      clear();
      navigate(`/order/${res.data.order.id}`, { state: { order: res.data.order, emailSent: res.data.emailSent, emailNote: res.data.emailNote } });
    } catch (err) {
      toast.error(err.message);
      if (err.errors?.length) {
        setErrors(Object.fromEntries(err.errors.map((e) => [e.field.split('.').pop(), e.message])));
      }
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="shell py-12">
      <h1 className="font-display text-4xl">Checkout</h1>

      <ol className="mt-6 flex flex-wrap gap-2 text-[11px] uppercase tracking-wider">
        {STEPS.map((label, i) => (
          <li key={label} className={`flex items-center gap-2 rounded-full border px-3 py-1.5 ${i === step ? 'border-accent text-accent' : i < step ? 'border-white/20 text-white/60' : 'border-white/10 text-white/30'}`}>
            {i < step ? <Check width={12} height={12} /> : <span>{i + 1}</span>} {label}
          </li>
        ))}
      </ol>

      <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_360px]">
        <motion.div key={step} initial={{ opacity: 0, x: 12 }} animate={{ opacity: 1, x: 0 }} className="space-y-5 rounded-2xl border border-white/10 bg-ink-900 p-6">
          {step === 0 && (
            <>
              <h2 className="font-display text-xl">Who is this for?</h2>
              <div className="grid gap-4 sm:grid-cols-2">
                <div><label className="field-label" htmlFor="name">Full name</label><input id="name" value={form.name} onChange={set('name')} className="field-input" autoComplete="name" />{errors.name && <p className="mt-1 text-xs text-red-400">{errors.name}</p>}</div>
                <div><label className="field-label" htmlFor="email">Email</label><input id="email" type="email" value={form.email} onChange={set('email')} className="field-input" autoComplete="email" />{errors.email && <p className="mt-1 text-xs text-red-400">{errors.email}</p>}</div>
                <div><label className="field-label" htmlFor="phone">Phone</label><input id="phone" value={form.phone} onChange={set('phone')} className="field-input" autoComplete="tel" />{errors.phone && <p className="mt-1 text-xs text-red-400">{errors.phone}</p>}</div>
              </div>
              {!user && <p className="text-xs text-white/40">Checking out as a guest. <Link to="/login" className="text-accent">Sign in</Link> to keep your order history.</p>}
            </>
          )}

          {step === 1 && (
            <>
              <h2 className="font-display text-xl">Where does it go?</h2>
              <div className="grid gap-4 sm:grid-cols-2">
                <div><label className="field-label" htmlFor="country">Country</label><input id="country" value={form.country} onChange={set('country')} className="field-input" /></div>
                <div><label className="field-label" htmlFor="city">City</label><input id="city" value={form.city} onChange={set('city')} className="field-input" />{errors.city && <p className="mt-1 text-xs text-red-400">{errors.city}</p>}</div>
                <div><label className="field-label" htmlFor="area">Area</label><input id="area" value={form.area} onChange={set('area')} className="field-input" /></div>
                <div><label className="field-label" htmlFor="address">Street address</label><input id="address" value={form.address} onChange={set('address')} className="field-input" autoComplete="street-address" />{errors.address && <p className="mt-1 text-xs text-red-400">{errors.address}</p>}</div>
                <div><label className="field-label" htmlFor="building">Building</label><input id="building" value={form.building} onChange={set('building')} className="field-input" /></div>
                <div><label className="field-label" htmlFor="apartment">Apartment</label><input id="apartment" value={form.apartment} onChange={set('apartment')} className="field-input" /></div>
              </div>
              <div><label className="field-label" htmlFor="instructions">Delivery notes</label><textarea id="instructions" rows={2} value={form.instructions} onChange={set('instructions')} className="field-input" /></div>
              <label className="flex items-center gap-2 text-sm text-white/60">
                <input type="checkbox" checked={form.saveAddress} onChange={(e) => setForm({ ...form, saveAddress: e.target.checked })} className="accent-accent" /> Save this address to my account
              </label>
            </>
          )}

          {step === 2 && (
            <>
              <h2 className="font-display text-xl">Delivery speed</h2>
              {[
                { id: 'standard', label: 'Standard', note: '2–4 working days', price: subtotal - discount >= FREE_OVER ? 0 : 599 },
                { id: 'express', label: 'Express', note: 'Next working day', price: 1499 },
              ].map((option) => (
                <label key={option.id} className={`flex cursor-pointer items-center justify-between rounded-xl border p-4 ${form.deliveryMethod === option.id ? 'border-accent bg-accent/5' : 'border-white/10'}`}>
                  <span className="flex items-center gap-3">
                    <input type="radio" name="delivery" value={option.id} checked={form.deliveryMethod === option.id} onChange={set('deliveryMethod')} className="accent-accent" />
                    <span><span className="block text-sm">{option.label}</span><span className="text-xs text-white/40">{option.note}</span></span>
                  </span>
                  <span className="text-sm">{option.price === 0 ? 'Free' : money(option.price)}</span>
                </label>
              ))}
            </>
          )}

          {step === 3 && (
            <>
              <h2 className="font-display text-xl">How do you want to pay?</h2>
              <label className={`flex cursor-pointer items-start gap-3 rounded-xl border p-4 ${form.paymentMethod === 'cod' ? 'border-accent bg-accent/5' : 'border-white/10'}`}>
                <input type="radio" name="payment" value="cod" checked={form.paymentMethod === 'cod'} onChange={set('paymentMethod')} className="mt-1 accent-accent" />
                <span><span className="block text-sm">Cash on delivery</span><span className="text-xs text-white/40">Pay the courier when the shoes arrive. Available everywhere we ship.</span></span>
              </label>
              <label className={`flex cursor-not-allowed items-start gap-3 rounded-xl border border-white/5 p-4 opacity-50`}>
                <input type="radio" name="payment" disabled className="mt-1" />
                <span><span className="block text-sm">Card (Stripe)</span><span className="text-xs text-white/40">Not configured on this store yet. Add the Stripe keys to enable it.</span></span>
              </label>
              <p className="flex items-center gap-2 text-xs text-white/40"><Lock width={13} height={13} /> Card details never touch this store; payments are only marked paid when a provider confirms them.</p>
            </>
          )}

          {step === 4 && (
            <>
              <h2 className="font-display text-xl">Check it over</h2>
              <div className="space-y-2 text-sm text-white/70">
                <p><span className="text-white/40">Name · </span>{form.name}</p>
                <p><span className="text-white/40">Email · </span>{form.email}</p>
                <p><span className="text-white/40">Phone · </span>{form.phone}</p>
                <p><span className="text-white/40">Ship to · </span>{[form.address, form.building, form.apartment, form.area, form.city, form.country].filter(Boolean).join(', ')}</p>
                <p><span className="text-white/40">Delivery · </span>{form.deliveryMethod === 'express' ? 'Express, next working day' : 'Standard, 2–4 days'}</p>
                <p><span className="text-white/40">Payment · </span>Cash on delivery</p>
              </div>
              <div className="space-y-2 rounded-xl border border-white/10 p-4">
                {items.map((i) => (
                  <div key={`${i.productId}-${i.color}-${i.size}`} className="flex justify-between text-sm">
                    <span>{i.name} · {i.color} · {i.size} × {i.qty}</span>
                    <span>{money(i.price * i.qty)}</span>
                  </div>
                ))}
              </div>
            </>
          )}

          <div className="flex items-center justify-between pt-2">
            <button type="button" onClick={back} disabled={step === 0} className="inline-flex items-center gap-2 text-sm text-white/50 disabled:opacity-30"><ArrowLeft width={15} height={15} /> Back</button>
            {step < STEPS.length - 1
              ? <button type="button" onClick={next} className="btn-primary">Continue <ArrowRight width={15} height={15} /></button>
              : <button type="button" onClick={submit} disabled={busy} className="btn-primary">{busy ? 'Placing order…' : `Place order · ${money(total)}`}</button>}
          </div>
        </motion.div>

        <aside className="h-fit space-y-4 rounded-2xl border border-white/10 bg-ink-900 p-6">
          <h2 className="font-display text-lg">Order summary</h2>
          <div className="space-y-2 text-sm text-white/60">
            <div className="flex justify-between"><span>Subtotal</span><span>{money(subtotal)}</span></div>
            {discount > 0 && <div className="flex justify-between text-emerald-400"><span>Discount</span><span>−{money(discount)}</span></div>}
            <div className="flex justify-between"><span>Shipping</span><span>{shippingFee === 0 ? 'Free' : money(shippingFee)}</span></div>
            <div className="flex justify-between border-t border-white/10 pt-3 text-base text-white"><span>Total</span><span className="font-display">{money(total)}</span></div>
          </div>
          <div className="flex gap-2">
            <input value={code} onChange={(e) => setCode(e.target.value)} placeholder="Discount code" aria-label="Discount code" className="field-input" />
            <button type="button" onClick={applyCode} className="btn-ghost px-4">Apply</button>
          </div>
          <p className="flex items-center gap-2 text-[11px] text-white/40"><Truck width={13} height={13} /> Free standard shipping over $150</p>
          <p className="flex items-center gap-2 text-[11px] text-white/40"><CreditCard width={13} height={13} /> Totals are recalculated on the server</p>
        </aside>
      </div>
    </div>
  );
}
