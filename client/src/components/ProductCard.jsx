import { motion, useMotionValue, useReducedMotion, useSpring, useMotionTemplate } from 'framer-motion';
import { Eye, Heart, ShoppingBag } from 'lucide-react';
import { useState } from 'react';
import QuickView from './QuickView.jsx';
import { Link } from 'react-router-dom';
import { money } from '../services/api.js';
import { useWishlist } from '../context/WishlistContext.jsx';
import StarRating from './StarRating.jsx';

export default function ProductCard({ product, index = 0, onQuickAdd }) {
  const reduce = useReducedMotion();
  const [quick, setQuick] = useState(false);
  const { has, toggle } = useWishlist();
  const rx = useMotionValue(0);
  const ry = useMotionValue(0);
  const srx = useSpring(rx, { stiffness: 200, damping: 22 });
  const sry = useSpring(ry, { stiffness: 200, damping: 22 });
  const transform = useMotionTemplate`perspective(900px) rotateX(${srx}deg) rotateY(${sry}deg)`;

  const image = product.images?.[0];
  const price = product.discountPrice || product.price;
  const inStock = product.variants?.some((v) => v.stock > 0) ?? true;

  return (
    <motion.article
      className="group card-surface relative overflow-hidden transition-colors duration-300 hover:border-accent/40"
      style={reduce ? undefined : { transform }}
      onPointerMove={(e) => {
        if (reduce) return;
        const rect = e.currentTarget.getBoundingClientRect();
        ry.set(((e.clientX - rect.left) / rect.width - 0.5) * 8);
        rx.set(-((e.clientY - rect.top) / rect.height - 0.5) * 6);
      }}
      onPointerLeave={() => { rx.set(0); ry.set(0); }}
      initial={reduce ? false : { opacity: 0, y: 26 }}
      whileInView={reduce ? undefined : { opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-50px' }}
      transition={{ duration: 0.55, delay: Math.min(index * 0.04, 0.28), ease: [0.16, 1, 0.3, 1] }}
    >
      <Link to={`/product/${product.slug}`} className="block">
        <div className="relative aspect-[4/3] overflow-hidden bg-ink-900">
          {image ? (
            <img
              src={image}
              alt={`${product.name} in ${product.colors?.[0]?.name || 'the main colourway'}`}
              loading={index < 4 ? 'eager' : 'lazy'}
              fetchPriority={index < 4 ? 'high' : 'auto'}
              decoding="async"
              className="h-full w-full object-cover transition-transform duration-700 ease-swift group-hover:scale-105"
            />
          ) : (
            <div className="grid h-full place-items-center text-xs uppercase tracking-widest text-white/30">No image</div>
          )}

          {product.discountPercent > 0 && (
            <span className="absolute left-3 top-3 rounded-full bg-accent px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-ink-950">
              -{product.discountPercent}%
            </span>
          )}
          {product.newArrival && product.discountPercent === 0 && (
            <span className="absolute left-3 top-3 rounded-full bg-white/90 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-ink-950">
              New
            </span>
          )}
          {!inStock && (
            <span className="absolute inset-0 grid place-items-center bg-ink-950/70 text-xs font-semibold uppercase tracking-[0.2em] text-white/80">
              Sold out
            </span>
          )}
        </div>
      </Link>

      <button
        type="button"
        onClick={() => setQuick(true)}
        className="absolute inset-x-3 top-[38%] z-10 flex items-center justify-center gap-2 rounded-xl border border-white/20 bg-ink-950/80 py-2 text-[11px] uppercase tracking-[0.16em] text-white opacity-0 backdrop-blur transition-opacity duration-300 group-hover:opacity-100 focus:opacity-100"
      >
        <Eye width={14} height={14} /> Quick view
      </button>

      <button
        type="button"
        aria-label={has(product._id) ? 'Remove from wishlist' : 'Add to wishlist'}
        onClick={() => toggle(product)}
        className="absolute right-3 top-3 grid h-9 w-9 place-items-center rounded-full border border-white/15 bg-ink-950/70 backdrop-blur transition-colors hover:border-accent hover:text-accent"
      >
        <Heart width={16} height={16} className={has(product._id) ? 'fill-accent text-accent' : ''} />
      </button>

      <div className="space-y-1.5 p-4">
        <p className="text-[11px] uppercase tracking-[0.16em] text-white/40">
          {product.brand?.name || 'RUNNER'} · {product.category?.name || 'Shoes'}
        </p>
        <Link to={`/product/${product.slug}`} className="block font-display text-base leading-tight hover:text-accent">
          {product.name}
        </Link>
        <StarRating value={product.rating} count={product.numReviews} />
        <div className="flex items-end justify-between pt-1">
          <span className="flex items-baseline gap-2">
            <span className="font-display text-lg">{money(price)}</span>
            {product.discountPrice && (
              <span className="text-xs text-white/40 line-through">{money(product.price)}</span>
            )}
          </span>
          <button
            type="button"
            disabled={!inStock}
            onClick={() => onQuickAdd?.(product)}
            className="inline-flex items-center gap-1.5 rounded-full border border-white/15 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-wider text-white/80 transition-colors hover:border-accent hover:text-accent disabled:opacity-40"
          >
            <ShoppingBag width={13} height={13} /> Quick add
          </button>
        </div>
      </div>
      <QuickView product={product} open={quick} onClose={() => setQuick(false)} />
    </motion.article>
  );
}
