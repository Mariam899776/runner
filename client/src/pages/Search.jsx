import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { listProducts } from '../services/catalog.js';
import ProductCard from '../components/ProductCard.jsx';
import { GridSkeleton } from '../components/Skeletons.jsx';
import { useCart } from '../context/CartContext.jsx';
import { useToast } from '../context/ToastContext.jsx';

export default function Search() {
  const [params] = useSearchParams();
  const q = params.get('q') || '';
  const [products, setProducts] = useState(null);
  const { add } = useCart();
  const toast = useToast();

  useEffect(() => {
    let alive = true;
    setProducts(null);
    if (!q) { setProducts([]); return undefined; }
    listProducts({ q, limit: 48 }).then((res) => { if (alive) setProducts(res.data); }).catch(() => { if (alive) setProducts([]); });
    return () => { alive = false; };
  }, [q]);

  const quickAdd = async (product) => {
    const size = product.variants?.find((v) => v.stock > 0)?.size;
    if (!size) { toast.error('Sold out.'); return; }
    await add(product, product.colors?.[0]?.name, size, 1);
  };

  return (
    <div className="shell py-12">
      <p className="eyebrow">Search</p>
      <h1 className="mt-2 font-display text-4xl">Results for “{q}”</h1>
      <div className="mt-8">
        {products === null ? <GridSkeleton count={8} /> : products.length === 0 ? (
          <div className="grid place-items-center gap-3 rounded-2xl border border-white/10 py-24 text-center">
            <p className="font-display text-xl">No matches.</p>
            <p className="text-sm text-white/50">Try a shorter word, or browse the whole collection.</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
            {products.map((p, i) => <ProductCard key={p._id} product={p} index={i} onQuickAdd={quickAdd} />)}
          </div>
        )}
      </div>
    </div>
  );
}
