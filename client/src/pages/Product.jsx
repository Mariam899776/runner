import { AnimatePresence, motion } from 'framer-motion';
import { Check, ChevronLeft, ChevronRight, Heart, Ruler, ShieldCheck, ShoppingBag, Star, Truck, X } from 'lucide-react';
import { Suspense, lazy, useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { getProduct, getRelated, listReviews } from '../services/catalog.js';
import { money } from '../services/api.js';
import { useCart } from '../context/CartContext.jsx';
import { useWishlist } from '../context/WishlistContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import StarRating from '../components/StarRating.jsx';
import ProductCard from '../components/ProductCard.jsx';
import Reveal from '../components/Reveal.jsx';
import { BlockSkeleton } from '../components/Skeletons.jsx';
import useSeo, { productJsonLd } from '../hooks/useSeo.js';
import { addReview } from '../services/catalog.js';

const ShoeViewer = lazy(() => import('../components/three/ShoeViewer.jsx'));

const RECENT_KEY = 'runner.recent.v1';

export default function Product() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { add } = useCart();
  const { has, toggle } = useWishlist();
  const toast = useToast();
  const { user } = useAuth();

  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [related, setRelated] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [color, setColor] = useState(null);
  useSeo({
    title: data ? `${data.name} — ${money(data.discountPrice || data.price)}` : 'Product',
    description: data?.shortDescription || data?.description?.slice(0, 155),
    image: data?.images?.[0],
    path: `/product/${slug}`,
    jsonLd: data ? productJsonLd(data) : undefined,
  });
  const [size, setSize] = useState(null);
  const [qty, setQty] = useState(1);
  const [gallery, setGallery] = useState(0);
  const [zoom, setZoom] = useState(false);
  const [sizeGuide, setSizeGuide] = useState(false);
  const [reviewForm, setReviewForm] = useState({ rating: 5, title: '', body: '' });
  const [reviewBusy, setReviewBusy] = useState(false);

  useEffect(() => {
    let alive = true;
    setData(null);
    setError('');
    setSize(null);
    getProduct(slug)
      .then((res) => {
        if (!alive) return;
        setData(res.data.product);
        setColor(res.data.product.colors?.[0]?.name || null);
        setReviews(res.data.reviews || []);
        getRelated(slug).then((r) => { if (alive) setRelated(r.data.products); }).catch(() => {});
        const recent = JSON.parse(localStorage.getItem(RECENT_KEY) || '[]');
        const next = [res.data.product.slug, ...recent.filter((s) => s !== res.data.product.slug)].slice(0, 8);
        localStorage.setItem(RECENT_KEY, JSON.stringify(next));
      })
      .catch((err) => { if (alive) setError(err.message); });
    return () => { alive = false; };
  }, [slug]);

  const product = data;
  const variant = useMemo(
    () => product?.variants?.find((v) => v.color === color && v.size === size),
    [product, color, size]
  );
  const stockForSize = (s) => product?.variants?.find((v) => v.color === color && v.size === s)?.stock ?? 0;
  const inStock = variant ? variant.stock > 0 : false;

  const addToBag = async (buyNow = false) => {
    if (!size) { toast.error('Pick your size first.'); return; }
    if (!inStock) { toast.error('That size is out of stock.'); return; }
    const ok = await add(product, color, size, qty);
    if (ok && buyNow) navigate('/checkout');
  };

  const submitReview = async (e) => {
    e.preventDefault();
    if (!user) { toast.error('Sign in to review this shoe.'); return; }
    setReviewBusy(true);
    try {
      await addReview(product._id, reviewForm);
      const res = await listReviews(product._id);
      setReviews(res.data.reviews);
      setReviewForm({ rating: 5, title: '', body: '' });
      toast.success('Thanks, your review is live.');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setReviewBusy(false);
    }
  };

  if (error) {
    return (
      <div className="shell grid place-items-center gap-4 py-32 text-center">
        <h1 className="font-display text-3xl">Not in the shop.</h1>
        <p className="text-sm text-white/50">{error}</p>
        <Link to="/shop" className="btn-primary">Back to the collection</Link>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="shell grid gap-8 py-12 lg:grid-cols-2">
        <BlockSkeleton className="aspect-square" />
        <div className="space-y-4">
          <BlockSkeleton className="h-10 w-2/3" />
          <BlockSkeleton className="h-6 w-1/3" />
          <BlockSkeleton className="h-32" />
        </div>
      </div>
    );
  }

  const images = product.images?.length ? product.images : ['/images/products/placeholder.png'];
  const activeColorIndex = Math.max(0, product.colors?.findIndex((c) => c.name === color) ?? 0);
  const shownImage = gallery === 0 ? (images[activeColorIndex] || images[0]) : (images[gallery] || images[0]);
  const galleryImages = [shownImage, ...images].slice(0, 4);
  const hasModel = Boolean(product.model3d?.url);

  return (
    <div className="shell py-10">
      <nav className="mb-6 flex items-center gap-2 text-xs text-white/40" aria-label="Breadcrumb">
        <Link to="/shop" className="hover:text-white">Shop</Link>
        <span>/</span>
        <Link to={`/shop?category=${product.category?.slug}`} className="hover:text-white">{product.category?.name}</Link>
        <span>/</span>
        <span className="text-white/70">{product.name}</span>
      </nav>

      <div className="grid gap-10 lg:grid-cols-2">
        {/* gallery + 3D */}
        <div>
          <div className="relative overflow-hidden rounded-3xl border border-white/10 bg-ink-900">
            <img
              src={galleryImages[0]}
              alt={`${product.name} in ${color}`}
              className={`aspect-square w-full cursor-zoom-in object-cover transition-transform duration-500 ${zoom ? 'scale-150' : 'scale-100'}`}
              onClick={() => setZoom((z) => !z)}
            />
            <div className="absolute bottom-3 left-1/2 flex -translate-x-1/2 gap-2">
              {galleryImages.map((img, i) => (
                <button key={img + i} type="button" onClick={() => setGallery(i)} aria-label={`Image ${i + 1}`}
                  className={`h-2.5 w-2.5 rounded-full ${gallery === i ? 'bg-accent' : 'bg-white/30'}`} />
              ))}
            </div>
          </div>

          <div className="mt-4 rounded-3xl border border-white/10 bg-ink-900 p-4">
            <div className="mb-2 flex items-center justify-between">
              <p className="text-[11px] uppercase tracking-[0.16em] text-white/40">
                {hasModel ? '3D model from the store' : '3D preview · built in code'}
              </p>
              <span className="text-[10px] uppercase tracking-widest text-accent">360°</span>
            </div>
            <Suspense fallback={<BlockSkeleton className="h-[320px]" />}>
              <ShoeViewer accent={product.colors?.find((c) => c.name === color)?.hex || '#FF5A1F'} height={320} />
            </Suspense>
            {hasModel && <p className="mt-2 text-[11px] text-white/30">{product.model3d.license || 'Licensed model'}</p>}
          </div>
        </div>

        {/* buy box */}
        <div className="space-y-6">
          <div>
            <p className="eyebrow">{product.brand?.name} · {product.category?.name}</p>
            <h1 className="mt-2 font-display text-4xl leading-tight">{product.name}</h1>
            <div className="mt-3 flex items-center gap-3">
              <StarRating value={product.rating} count={product.numReviews} />
              <span className="text-xs text-white/30">·</span>
              <span className="text-xs text-white/50">{product.soldCount} sold</span>
            </div>
          </div>

          <div className="flex items-baseline gap-3">
            <span className="font-display text-3xl">{money(product.discountPrice || product.price)}</span>
            {product.discountPrice && (
              <>
                <span className="text-sm text-white/40 line-through">{money(product.price)}</span>
                <span className="rounded-full bg-accent/15 px-2 py-1 text-[11px] font-bold text-accent">-{product.discountPercent}%</span>
              </>
            )}
          </div>

          <p className="text-sm leading-relaxed text-white/60">{product.description}</p>

          <div>
            <div className="mb-2 flex items-center justify-between">
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-white/40">Colour · {color}</p>
            </div>
            <div className="flex gap-2">
              {product.colors.map((c) => (
                <button key={c.name} type="button" onClick={() => { setColor(c.name); setSize(null); }} aria-pressed={color === c.name} aria-label={c.name}
                  className={`h-9 w-9 rounded-full border ${color === c.name ? 'border-accent ring-2 ring-accent/40' : 'border-white/20'}`} style={{ background: c.hex }} />
              ))}
            </div>
          </div>

          <div>
            <div className="mb-2 flex items-center justify-between">
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-white/40">Size (EU)</p>
              <button type="button" onClick={() => setSizeGuide(true)} className="inline-flex items-center gap-1 text-[11px] uppercase tracking-wider text-accent">
                <Ruler width={13} height={13} /> Size guide
              </button>
            </div>
            <div className="flex flex-wrap gap-2">
              {product.sizes.map((s) => {
                const stock = stockForSize(s);
                return (
                  <button key={s} type="button" disabled={stock === 0} onClick={() => setSize(s)} aria-pressed={size === s}
                    title={stock === 0 ? 'Sold out' : `${stock} in stock`}
                    className={`min-w-12 rounded-xl border px-3 py-2.5 text-sm transition-colors ${size === s ? 'border-accent bg-accent text-ink-950' : 'border-white/15 text-white/80 hover:border-white/40'} disabled:cursor-not-allowed disabled:opacity-30`}>
                    {s}
                  </button>
                );
              })}
            </div>
            {size && (
              <p className={`mt-2 text-xs ${inStock ? 'text-emerald-400' : 'text-red-400'}`}>
                {inStock ? <><Check width={12} height={12} className="inline" /> In stock · {variant.stock} left in {color}, size {size}</> : 'Sold out in that size'}
              </p>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="inline-flex items-center rounded-full border border-white/15">
              <button type="button" onClick={() => setQty((q) => Math.max(1, q - 1))} className="px-3 py-2 text-white/60" aria-label="Fewer">−</button>
              <span className="min-w-8 text-center text-sm">{qty}</span>
              <button type="button" onClick={() => setQty((q) => Math.min(10, q + 1))} className="px-3 py-2 text-white/60" aria-label="More">+</button>
            </div>
            <button type="button" onClick={() => addToBag(false)} disabled={!inStock} className="btn-primary flex-1 disabled:opacity-40">
              <ShoppingBag width={16} height={16} /> Add to cart
            </button>
            <button type="button" onClick={() => addToBag(true)} disabled={!inStock} className="btn-ghost disabled:opacity-40">Buy now</button>
            <button type="button" onClick={() => toggle(product)} aria-label="Wishlist" className="grid h-11 w-11 place-items-center rounded-full border border-white/15 hover:border-accent hover:text-accent">
              <Heart width={17} height={17} className={has(product._id) ? 'fill-accent text-accent' : ''} />
            </button>
          </div>

          <ul className="grid gap-3 border-t border-white/10 pt-5 text-xs text-white/50 sm:grid-cols-2">
            <li className="flex items-center gap-2"><Truck width={14} height={14} className="text-accent" /> Free shipping over $150 · 2–4 days</li>
            <li className="flex items-center gap-2"><ShieldCheck width={14} height={14} className="text-accent" /> 30-day returns, no questions</li>
            <li className="flex items-center gap-2"><Check width={14} height={14} className="text-accent" /> Cash on delivery available</li>
            <li className="flex items-center gap-2"><Star width={14} height={14} className="text-accent" /> {product.numReviews} verified reviews</li>
          </ul>

          {product.specs && (
            <dl className="grid gap-2 rounded-2xl border border-white/10 bg-ink-900 p-5 text-sm">
              {Object.entries(product.specs).filter(([, v]) => v).map(([k, v]) => (
                <div key={k} className="flex justify-between gap-4 border-b border-white/5 py-1.5 last:border-0">
                  <dt className="text-white/40 capitalize">{k}</dt>
                  <dd className="text-right text-white/80">{v}</dd>
                </div>
              ))}
            </dl>
          )}
        </div>
      </div>

      {/* reviews */}
      <section className="mt-16 grid gap-10 lg:grid-cols-[1fr_360px]">
        <div>
          <h2 className="font-display text-2xl">Reviews ({reviews.length})</h2>
          <div className="mt-6 space-y-4">
            {reviews.length === 0 && <p className="text-sm text-white/40">No reviews yet. Be the first.</p>}
            {reviews.map((r) => (
              <article key={r._id} className="rounded-2xl border border-white/10 bg-ink-900 p-5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium">{r.name}</span>
                    {r.verifiedPurchase && <span className="rounded-full bg-emerald-500/15 px-2 py-0.5 text-[10px] uppercase tracking-wider text-emerald-400">Verified purchase</span>}
                  </div>
                  <StarRating value={r.rating} showValue={false} />
                </div>
                {r.title && <p className="mt-2 font-medium">{r.title}</p>}
                <p className="mt-1 text-sm text-white/60">{r.body}</p>
                <p className="mt-2 text-[11px] text-white/30">{new Date(r.createdAt).toLocaleDateString()}</p>
              </article>
            ))}
          </div>
        </div>

        <form onSubmit={submitReview} className="h-fit rounded-2xl border border-white/10 bg-ink-900 p-5">
          <h3 className="font-display text-lg">Write a review</h3>
          {!user && <p className="mt-2 text-xs text-white/40">Sign in to review. Only customers who bought this shoe get the verified badge.</p>}
          <div className="mt-4 space-y-3">
            <div>
              <label className="field-label" htmlFor="rating">Rating</label>
              <select id="rating" value={reviewForm.rating} onChange={(e) => setReviewForm({ ...reviewForm, rating: Number(e.target.value) })} className="field-input">
                {[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{n} star{n > 1 ? 's' : ''}</option>)}
              </select>
            </div>
            <div>
              <label className="field-label" htmlFor="title">Title</label>
              <input id="title" value={reviewForm.title} onChange={(e) => setReviewForm({ ...reviewForm, title: e.target.value })} className="field-input" maxLength={90} />
            </div>
            <div>
              <label className="field-label" htmlFor="body">Review</label>
              <textarea id="body" rows={4} required value={reviewForm.body} onChange={(e) => setReviewForm({ ...reviewForm, body: e.target.value })} className="field-input" maxLength={1200} />
            </div>
            <button type="submit" disabled={reviewBusy || !user} className="btn-primary w-full disabled:opacity-40">{reviewBusy ? 'Sending…' : 'Post review'}</button>
          </div>
        </form>
      </section>

      {related.length > 0 && (
        <section className="mt-16">
          <h2 className="font-display text-2xl">You might also like</h2>
          <div className="mt-6 grid grid-cols-2 gap-4 md:grid-cols-4">
            {related.slice(0, 4).map((p, i) => <ProductCard key={p._id} product={p} index={i} />)}
          </div>
        </section>
      )}

      <AnimatePresence>
        {sizeGuide && (
          <motion.div className="fixed inset-0 z-[110] grid place-items-center bg-black/70 p-4" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <motion.div className="w-full max-w-md rounded-2xl border border-white/10 bg-ink-900 p-6" initial={{ scale: 0.95 }} animate={{ scale: 1 }} exit={{ scale: 0.95 }}>
              <div className="flex items-center justify-between">
                <h3 className="font-display text-lg">Size guide</h3>
                <button type="button" onClick={() => setSizeGuide(false)} aria-label="Close"><X width={18} height={18} /></button>
              </div>
              <table className="mt-4 w-full text-sm">
                <thead><tr className="text-left text-white/40"><th className="py-1">EU</th><th>UK</th><th>US</th><th>CM</th></tr></thead>
                <tbody>
                  {[['38', '5', '6', '24'], ['39', '6', '6.5', '24.7'], ['40', '6.5', '7.5', '25.4'], ['41', '7.5', '8', '26'], ['42', '8', '9', '26.7'], ['43', '9', '10', '27.3'], ['44', '9.5', '10.5', '28'], ['45', '10.5', '11.5', '28.7']].map((row) => (
                    <tr key={row[0]} className="border-t border-white/5"><td className="py-1.5">{row[0]}</td><td>{row[1]}</td><td>{row[2]}</td><td>{row[3]}</td></tr>
                  ))}
                </tbody>
              </table>
              <p className="mt-4 text-xs text-white/40">Between sizes? Go up half a size for running, stay true to size for lifestyle.</p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
