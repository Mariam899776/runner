import { Instagram, Twitter, Youtube, CreditCard, Truck } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { subscribeNewsletter } from '../services/catalog.js';
import { useToast } from '../context/ToastContext.jsx';
import { useLanguage } from '../context/LanguageContext.jsx';

export default function Footer() {
  const [email, setEmail] = useState('');
  const [busy, setBusy] = useState(false);
  const toast = useToast();
  const { t } = useLanguage();

  const submit = async (e) => {
    e.preventDefault();
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
      toast.error('That email does not look right.');
      return;
    }
    setBusy(true);
    try {
      await subscribeNewsletter(email, 'footer');
      toast.success('You are on the list. Watch your inbox.');
      setEmail('');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <footer className="mt-24 border-t border-white/10 bg-ink-900">
      <div className="shell grid gap-10 py-14 md:grid-cols-2 lg:grid-cols-5">
        <div className="lg:col-span-2">
          <p className="font-display text-2xl font-bold tracking-[0.22em]">RUNNER<span className="text-accent">.</span></p>
          <p className="mt-3 max-w-sm text-sm text-white/50">
            Engineered for speed, designed for life. Built in Cairo, worn everywhere.
          </p>
          <form onSubmit={submit} className="mt-6 flex max-w-sm gap-2">
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Email for the next drop"
              aria-label="Email address"
              className="field-input"
              required
            />
            <button type="submit" disabled={busy} className="btn-primary whitespace-nowrap px-5">{busy ? '…' : 'Join'}</button>
          </form>
          <div className="mt-6 flex gap-3 text-white/60">
            <a href="https://instagram.com" aria-label="Instagram" className="rounded-full border border-white/10 p-2 hover:border-accent hover:text-accent"><Instagram width={16} height={16} /></a>
            <a href="https://twitter.com" aria-label="Twitter" className="rounded-full border border-white/10 p-2 hover:border-accent hover:text-accent"><Twitter width={16} height={16} /></a>
            <a href="https://youtube.com" aria-label="YouTube" className="rounded-full border border-white/10 p-2 hover:border-accent hover:text-accent"><Youtube width={16} height={16} /></a>
          </div>
        </div>

        <div>
          <p className="mb-4 text-[11px] font-semibold uppercase tracking-[0.18em] text-accent">Shop</p>
          <ul className="space-y-2 text-sm text-white/60">
            <li><Link to="/shop" className="hover:text-white">All shoes</Link></li>
            <li><Link to="/men" className="hover:text-white">Men</Link></li>
            <li><Link to="/women" className="hover:text-white">Women</Link></li>
            <li><Link to="/kids" className="hover:text-white">Kids</Link></li>
            <li><Link to="/shop?sort=newest" className="hover:text-white">New arrivals</Link></li>
          </ul>
        </div>

        <div>
          <p className="mb-4 text-[11px] font-semibold uppercase tracking-[0.18em] text-accent">Help</p>
          <ul className="space-y-2 text-sm text-white/60">
            <li><Link to="/track" className="hover:text-white">Track an order</Link></li>
            <li><Link to="/shipping-returns" className="hover:text-white">Shipping &amp; returns</Link></li>
            <li><Link to="/faq" className="hover:text-white">FAQ</Link></li>
            <li><Link to="/contact" className="hover:text-white">Contact us</Link></li>
            <li><Link to="/account" className="hover:text-white">My account</Link></li>
          </ul>
        </div>

        <div>
          <p className="mb-4 text-[11px] font-semibold uppercase tracking-[0.18em] text-accent">Company</p>
          <ul className="space-y-2 text-sm text-white/60">
            <li><Link to="/about" className="hover:text-white">About RUNNER</Link></li>
            <li><Link to="/privacy" className="hover:text-white">Privacy policy</Link></li>
            <li><Link to="/terms" className="hover:text-white">Terms &amp; conditions</Link></li>
            <li><Link to="/admin" className="hover:text-white">Admin</Link></li>
          </ul>
        </div>
      </div>

      <div className="shell flex flex-col gap-4 border-t border-white/10 py-6 text-xs text-white/40 md:flex-row md:items-center md:justify-between">
        <p>© {new Date().getFullYear()} RUNNER. {t('footer.rights')}</p>
        <div className="flex flex-wrap items-center gap-4">
          <span className="inline-flex items-center gap-1.5"><Truck width={14} height={14} /> Free shipping over $150</span>
          <span className="inline-flex items-center gap-1.5"><CreditCard width={14} height={14} /> Cash on delivery · Card when configured</span>
        </div>
      </div>
    </footer>
  );
}
