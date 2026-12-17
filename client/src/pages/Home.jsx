import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { ArrowRight, ChevronRight, Sparkles, Truck, RotateCcw, ShieldCheck } from 'lucide-react';
import { Suspense, lazy, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { getCategories, getPromotions, listProducts, listReviews } from '../services/catalog.js';
import { useCart } from '../context/CartContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { useGsap } from '../hooks/useGsap.js';
import ProductCard from '../components/ProductCard.jsx';
import Reveal from '../components/Reveal.jsx';
import Magnetic from '../components/Magnetic.jsx';
import StarRating from '../components/StarRating.jsx';
import { GridSkeleton } from '../components/Skeletons.jsx';
import { money } from '../services/api.js';
import { useLanguage } from '../context/LanguageContext.jsx';

const ShoeViewer = lazy(() => import('../components/three/ShoeViewer.jsx'));

const COLORWAYS = [
  { name: 'Ember', hex: '#FF5A1F', body: '#141414' },
  { name: 'Onyx', hex: '#9a9a9a', body: '#0c0c0c' },
  { name: 'Chalk', hex: '#E9E5DF', body: '#1d1d1d' },
];

export default function Home() {
  const [best, setBest] = useState(null);
  const [fresh, setFresh] = useState(null);
  const [categories, setCategories] = useState([]);
  const [promos, setPromos] = useState([]);
  const [colorway, setColorway] = useState(COLORWAYS[0]);
  const { add } = useCart();
  const toast = useToast();
  const { t } = useLanguage();
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll();
  const heroY = useTransform(scrollYProgress, [0, 0.3], [0, -70]);

  const heroScope = useGsap((gsap) => {
    const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });
    tl.from('[data-hero-line]', { yPercent: 110, opacity: 0, duration: 1, stagger: 0.12 })
      .from('[data-hero-sub]', { y: 20, opacity: 0, duration: 0.7 }, '-=0.5')
      .from('[data-hero-cta]', { y: 16, opacity: 0, duration: 0.6 }, '-=0.45');

    gsap.utils.toArray('[data-parallax]').forEach((el) => {
      gsap.to(el, {
        yPercent: -12,
        ease: 'none',
        scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: true },
      });
    });
  }, []);

  useEffect(() => {
    let alive = true;
    Promise.all([
      listProducts({ sort: 'best-selling', limit: 8 }),
      listProducts({ sort: 'newest', limit: 4 }),
      getCategories(),
      getPromotions(),
    ]).then(([bestRes, freshRes, catRes, promoRes]) => {
      if (!alive) return;
      setBest(bestRes.data);
      setFresh(freshRes.data);
      setCategories(catRes.data.categories);
      setPromos(promoRes.data.promotions);
    }).catch(() => { if (alive) { setBest([]); setFresh([]); } });
    return () => { alive = false; };
  }, []);

  const quickAdd = async (product) => {
    const color = product.colors?.[0]?.name;
    const size = product.variants?.find((v) => v.stock > 0)?.size;
    if (!size) { toast.error('That shoe is sold out.'); return; }
    await add(product, color, size, 1);
  };

  const promo = promos[0];
  const featuredCategories = useMemo(() => categories.slice(0, 5), [categories]);

  return (
    <div>
      {/* ------------------------------ hero ------------------------------ */}
      <section ref={heroScope} className="relative overflow-hidden">
        <div className="shell grid min-h-[86vh] items-center gap-8 py-16 lg:grid-cols-[1.05fr_1fr] lg:py-0">
          <div className="relative z-10">
            <p className="eyebrow"><Sparkles width={14} height={14} /> New season · Velocity 01</p>
            <h1 className="mt-5 font-display text-[clamp(2.6rem,7vw,5.4rem)] font-bold uppercase leading-[0.92]">
              <span className="block overflow-hidden"><span data-hero-line className="block">Move</span></span>
              <span className="block overflow-hidden"><span data-hero-line className="block text-accent">Beyond</span></span>
              <span className="block overflow-hidden"><span data-hero-line className="block">Limits.</span></span>
            </h1>
            <p data-hero-sub className="mt-6 max-w-md text-base text-white/60">
              {t('hero.subtitle')} Carbon-plated foam, engineered mesh, and a fit that disappears on your foot.
            </p>
            <div data-hero-cta className="mt-9 flex flex-wrap items-center gap-3">
              <Magnetic>
                <Link to="/shop" className="btn-primary">Shop now <ArrowRight width={16} height={16} /></Link>
              </Magnetic>
              <Link to="/about" className="btn-ghost">Explore collection <ChevronRight width={16} height={16} /></Link>
            </div>
            <dl className="mt-12 grid max-w-md grid-cols-3 gap-4 border-t border-white/10 pt-6 text-xs text-white/50">
              <div><dt className="text-white/40">Free shipping</dt><dd className="mt-1 text-sm text-white">Over $150</dd></div>
              <div><dt className="text-white/40">Returns</dt><dd className="mt-1 text-sm text-white">30 days</dd></div>
              <div><dt className="text-white/40">Tested</dt><dd className="mt-1 text-sm text-white">1,200 km</dd></div>
            </dl>
          </div>

          <motion.div className="relative" style={reduce ? undefined : { y: heroY }}>
            <div className="absolute inset-0 -z-10 rounded-full bg-accent/20 blur-[120px]" aria-hidden="true" />
            <Suspense fallback={<div className="skeleton h-[420px] w-full" />}>
              <ShoeViewer accent={colorway.hex} body={colorway.body} height={480} />
            </Suspense>
            <div className="mt-4 flex items-center justify-center gap-3">
              {COLORWAYS.map((c) => (
                <button
                  key={c.name}
                  type="button"
                  onClick={() => setColorway(c)}
                  aria-pressed={colorway.name === c.name}
                  aria-label={`${c.name} colourway`}
                  className={`h-8 w-8 rounded-full border transition-transform hover:scale-110 ${colorway.name === c.name ? 'border-accent ring-2 ring-accent/40' : 'border-white/20'}`}
                  style={{ background: c.hex }}
                />
              ))}
              <span className="ml-2 text-[11px] uppercase tracking-[0.16em] text-white/40">{colorway.name}</span>
            </div>
          </motion.div>
        </div>
      </section>

      {/* --------------------------- marquee ---------------------------- */}
      <div className="overflow-hidden border-y border-white/10 bg-ink-900 py-3" aria-hidden="true">
        <div className="flex w-max animate-marquee gap-10 whitespace-nowrap font-display text-sm uppercase tracking-[0.3em] text-white/50">
          {Array.from({ length: 2 }).map((_, dup) => (
            <div key={dup} className="flex gap-10">
              {['Carbon plate', 'Engineered mesh', '30-day returns', 'Free shipping over $150', 'Built in Cairo', 'Move beyond limits'].map((item) => (
                <span key={item} className="flex items-center gap-10">{item}<span className="text-accent">✦</span></span>
              ))}
            </div>
          ))}
        </div>
      </div>

      {/* -------------------------- categories -------------------------- */}
      <section className="shell py-20">
        <div className="flex items-end justify-between gap-6">
          <div>
            <p className="eyebrow">Shop by category</p>
            <h2 className="mt-3 font-display text-3xl md:text-4xl">Find your lane.</h2>
          </div>
          <Link to="/shop" className="hidden text-sm uppercase tracking-[0.14em] text-accent hover:underline md:block">All shoes</Link>
        </div>

        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {featuredCategories.map((cat, i) => (
            <Reveal key={cat._id} delay={i * 0.05} className={i === 0 ? 'sm:col-span-2 lg:col-span-2' : ''}>
              <Link
                to={`/shop?category=${cat.slug}`}
                className="group relative flex h-56 items-end overflow-hidden rounded-2xl border border-white/10 bg-ink-800 p-6 transition-colors hover:border-accent/50"
              >
                <div className="absolute inset-0 -z-0 bg-gradient-to-t from-ink-950 via-ink-950/40 to-transparent" />
                <div className="absolute -right-6 -top-6 h-40 w-40 rounded-full bg-accent/15 blur-3xl transition-transform duration-500 group-hover:scale-125" />
                <div className="relative z-10">
                  <p className="font-display text-2xl">{cat.name}</p>
                  <p className="text-sm text-white/50">{cat.productCount} styles</p>
                </div>
                <ArrowRight className="relative z-10 ml-auto text-white/40 transition-transform group-hover:translate-x-1 group-hover:text-accent" width={20} height={20} />
              </Link>
            </Reveal>
          ))}
        </div>
      </section>

      {/* -------------------------- best sellers ------------------------ */}
      <section className="shell py-10">
        <div className="flex items-end justify-between gap-6">
          <div>
            <p className="eyebrow">Best sellers</p>
            <h2 className="mt-3 font-display text-3xl md:text-4xl">What everyone is wearing.</h2>
          </div>
          <Link to="/shop?sort=best-selling" className="hidden text-sm uppercase tracking-[0.14em] text-accent hover:underline md:block">See all</Link>
        </div>
        <div className="mt-8">
          {best === null ? <GridSkeleton /> : (
            <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
              {best.slice(0, 8).map((product, i) => (
                <ProductCard key={product._id} product={product} index={i} onQuickAdd={quickAdd} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* --------------------------- 3D showcase ------------------------ */}
      <section className="relative overflow-hidden border-y border-white/10 bg-ink-900 py-20">
        <div className="shell grid items-center gap-10 lg:grid-cols-2">
          <div data-parallax>
            <p className="eyebrow">360° showroom</p>
            <h2 className="mt-3 font-display text-3xl md:text-4xl">Look at it from every angle.</h2>
            <p className="mt-4 max-w-md text-sm text-white/60">
              Drag the shoe to spin it, pinch or scroll to zoom, and let go to watch it settle. It is real
              geometry rendered live in your browser, not a video and not a picture.
            </p>
            <ul className="mt-6 space-y-3 text-sm text-white/60">
              {['Drag to rotate · scroll to zoom', 'Colourways change the shoe itself', 'Pauses when it leaves the screen', 'Stands still for reduced motion'].map((line) => (
                <li key={line} className="flex items-center gap-3"><span className="h-1.5 w-1.5 rounded-full bg-accent" />{line}</li>
              ))}
            </ul>
            <Link to="/shop" className="btn-primary mt-8">See it on a product page <ArrowRight width={16} height={16} /></Link>
          </div>
          <div className="relative">
            <div className="absolute inset-0 -z-10 rounded-full bg-accent/10 blur-[100px]" aria-hidden="true" />
            <Suspense fallback={<div className="skeleton h-[420px] w-full" />}>
              <ShoeViewer accent="#FF5A1F" height={440} hint={false} />
            </Suspense>
          </div>
        </div>
      </section>

      {/* --------------------------- new arrivals ----------------------- */}
      <section className="shell py-20">
        <div className="flex items-end justify-between gap-6">
          <div>
            <p className="eyebrow">New arrivals</p>
            <h2 className="mt-3 font-display text-3xl md:text-4xl">Just landed.</h2>
          </div>
          <Link to="/shop?sort=newest" className="hidden text-sm uppercase tracking-[0.14em] text-accent hover:underline md:block">See all</Link>
        </div>
        <div className="mt-8">
          {fresh === null ? <GridSkeleton count={4} /> : (
            <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
              {fresh.slice(0, 4).map((product, i) => (
                <ProductCard key={product._id} product={product} index={i} onQuickAdd={quickAdd} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* -------------------------- brand story ------------------------- */}
      <section className="shell py-16">
        <Reveal className="grid items-center gap-10 rounded-3xl border border-white/10 bg-ink-900 p-8 md:p-12 lg:grid-cols-2">
          <div>
            <p className="eyebrow">Every step has a story</p>
            <h2 className="mt-3 font-display text-3xl md:text-4xl">Built by runners, for people who move.</h2>
            <p className="mt-4 text-sm text-white/60">
              RUNNER started with one complaint: shoes that look fast but feel slow. We build in small runs,
              test on real roads, and keep every pair repairable. Twelve silhouettes, no filler.
            </p>
            <div className="mt-8 grid gap-4 sm:grid-cols-3">
              {[{ icon: Truck, label: 'Free shipping over $150' }, { icon: RotateCcw, label: '30-day free returns' }, { icon: ShieldCheck, label: '2-year sole warranty' }].map(({ icon: Icon, label }) => (
                <div key={label} className="flex items-center gap-3 text-xs text-white/60"><Icon width={16} height={16} className="text-accent" />{label}</div>
              ))}
            </div>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            {['1,200 km of road testing', 'Recycled knit uppers', 'Repairable soles', 'Made in small batches'].map((item, i) => (
              <div key={item} className="rounded-2xl border border-white/10 bg-ink-800 p-5">
                <p className="font-display text-2xl text-accent">0{i + 1}</p>
                <p className="mt-2 text-sm text-white/60">{item}</p>
              </div>
            ))}
          </div>
        </Reveal>
      </section>

      {/* --------------------------- promo banner ----------------------- */}
      {promo && (
        <section className="shell pb-10">
          <Reveal className="flex flex-col items-start justify-between gap-6 rounded-3xl border border-accent/30 bg-gradient-to-r from-accent/15 via-ink-900 to-ink-900 p-8 md:flex-row md:items-center md:p-10">
            <div>
              <p className="eyebrow">Limited drop</p>
              <h3 className="mt-2 font-display text-2xl md:text-3xl">{promo.title}</h3>
              {promo.subtitle && <p className="mt-2 max-w-xl text-sm text-white/60">{promo.subtitle}</p>}
              {promo.code && <p className="mt-3 text-sm text-white/70">Use code <span className="rounded-md bg-accent px-2 py-1 font-mono text-xs font-bold text-ink-950">{promo.code}</span></p>}
            </div>
            <Link to={promo.ctaHref || '/shop'} className="btn-primary">{promo.ctaLabel || 'Shop now'} <ArrowRight width={16} height={16} /></Link>
          </Reveal>
        </section>
      )}
    </div>
  );
}
