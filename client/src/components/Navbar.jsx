import { AnimatePresence, motion } from 'framer-motion';
import { Heart, Menu, Search, ShoppingBag, User, X, Globe } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { useCart } from '../context/CartContext.jsx';
import { useWishlist } from '../context/WishlistContext.jsx';
import { useLanguage } from '../context/LanguageContext.jsx';
import SearchOverlay from './SearchOverlay.jsx';

const LINKS = [
  { to: '/shop', key: 'nav.shop' },
  { to: '/men', key: 'nav.men' },
  { to: '/women', key: 'nav.women' },
  { to: '/kids', key: 'nav.kids' },
  { to: '/shop?sort=newest', key: 'nav.new' },
  { to: '/collections', key: 'nav.collections' },
];

export default function Navbar() {
  const { count, setOpen: openCart } = useCart();
  const { count: wishCount } = useWishlist();
  const { user } = useAuth();
  const { t, lang, setLang } = useLanguage();
  const [scrolled, setScrolled] = useState(false);
  const [mobile, setMobile] = useState(false);
  const [search, setSearch] = useState(false);
  const location = useLocation();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => { setMobile(false); }, [location.pathname]);

  return (
    <>
      <header className={`fixed inset-x-0 top-0 z-[80] transition-colors duration-300 ${scrolled ? 'border-b border-white/10 bg-ink-950/85 backdrop-blur-xl' : 'bg-transparent'}`}>
        <div className="shell flex h-16 items-center justify-between gap-4 md:h-20">
          <Link to="/" className="font-display text-xl font-bold tracking-[0.22em]" aria-label="RUNNER home">
            RUNNER<span className="text-accent">.</span>
          </Link>

          <nav className="hidden items-center gap-7 lg:flex" aria-label="Main">
            {LINKS.map((link) => (
              <NavLink
                key={link.to + link.key}
                to={link.to}
                className={({ isActive }) => `text-[12px] font-medium uppercase tracking-[0.14em] transition-colors ${isActive ? 'text-accent' : 'text-white/70 hover:text-white'}`}
              >
                {t(link.key)}
              </NavLink>
            ))}
          </nav>

          <div className="flex items-center gap-1.5">
            <button type="button" onClick={() => setSearch(true)} aria-label="Search" className="grid h-10 w-10 place-items-center rounded-full text-white/80 transition-colors hover:bg-white/10 hover:text-accent">
              <Search width={18} height={18} />
            </button>
            <button
              type="button"
              onClick={() => setLang(lang === 'en' ? 'ar' : 'en')}
              aria-label="Switch language"
              className="hidden h-10 items-center gap-1.5 rounded-full px-3 text-[11px] uppercase tracking-widest text-white/70 transition-colors hover:text-accent sm:inline-flex"
            >
              <Globe width={15} height={15} /> {lang === 'en' ? 'AR' : 'EN'}
            </button>
            <Link to="/wishlist" aria-label="Wishlist" className="relative grid h-10 w-10 place-items-center rounded-full text-white/80 transition-colors hover:bg-white/10 hover:text-accent">
              <Heart width={18} height={18} />
              {wishCount > 0 && <span className="absolute right-1 top-1 grid h-4 min-w-4 place-items-center rounded-full bg-accent px-1 text-[10px] font-bold text-ink-950">{wishCount}</span>}
            </Link>
            <Link to={user ? '/account' : '/login'} aria-label="Account" className="grid h-10 w-10 place-items-center rounded-full text-white/80 transition-colors hover:bg-white/10 hover:text-accent">
              <User width={18} height={18} />
            </Link>
            <button type="button" onClick={() => openCart(true)} aria-label={`Cart with ${count} items`} className="relative grid h-10 w-10 place-items-center rounded-full text-white/80 transition-colors hover:bg-white/10 hover:text-accent">
              <ShoppingBag width={18} height={18} />
              <AnimatePresence>
                {count > 0 && (
                  <motion.span
                    key={count}
                    initial={{ scale: 0.4, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.4, opacity: 0 }}
                    className="absolute right-1 top-1 grid h-4 min-w-4 place-items-center rounded-full bg-accent px-1 text-[10px] font-bold text-ink-950"
                  >
                    {count}
                  </motion.span>
                )}
              </AnimatePresence>
            </button>
            <button type="button" onClick={() => setMobile((m) => !m)} aria-label="Menu" aria-expanded={mobile} className="grid h-10 w-10 place-items-center rounded-full text-white/80 lg:hidden">
              {mobile ? <X width={18} height={18} /> : <Menu width={18} height={18} />}
            </button>
          </div>
        </div>

        <AnimatePresence>
          {mobile && (
            <motion.nav
              className="border-t border-white/10 bg-ink-950/98 px-5 pb-6 pt-2 lg:hidden"
              initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }}
            >
              {LINKS.map((link) => (
                <Link key={link.to + link.key} to={link.to} className="block border-b border-white/5 py-3 text-sm uppercase tracking-[0.14em] text-white/80">
                  {t(link.key)}
                </Link>
              ))}
              <Link to="/track" className="block py-3 text-sm uppercase tracking-[0.14em] text-white/60">Track order</Link>
              <button type="button" onClick={() => setLang(lang === 'en' ? 'ar' : 'en')} className="mt-2 inline-flex items-center gap-2 text-sm uppercase tracking-[0.14em] text-accent">
                <Globe width={15} height={15} /> {lang === 'en' ? 'العربية' : 'English'}
              </button>
            </motion.nav>
          )}
        </AnimatePresence>
      </header>
      <SearchOverlay open={search} onClose={() => setSearch(false)} />
    </>
  );
}
