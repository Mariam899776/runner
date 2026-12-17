import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { listProducts } from '../services/catalog.js';
import ProductCard from '../components/ProductCard.jsx';
import { GridSkeleton } from '../components/Skeletons.jsx';
import { useCart } from '../context/CartContext.jsx';
import { useToast } from '../context/ToastContext.jsx';

export default function Collection({ gender, category, title }) {
  const [products, setProducts] = useState(null);
  const { add } = useCart();
  const toast = useToast();

  useEffect(() => {
    let alive = true;
    setProducts(null);
    listProducts({ gender, category, limit: 48 })
      .then((res) => { if (alive) setProducts(res.data); })
      .catch(() => { if (alive) setProducts([]); });
    return () => { alive = false; };
  }, [gender, category]);

  const quickAdd = async (product) => {
    const color = product.colors?.[0]?.name;
    const size = product.variants?.find((v) => v.stock > 0)?.size;
    if (!size) { toast.error('That shoe is sold out.'); return; }
    await add(product, color, size, 1);
  };

  return (
    <div className="shell py-12">
      <p className="eyebrow">Collection</p>
      <h1 className="mt-2 font-display text-4xl md:text-5xl">{title}</h1>
      <p className="mt-2 text-sm text-white/50">{products?.length ?? '—'} styles in this collection.</p>

      <div className="mt-8">
        {products === null ? <GridSkeleton /> : products.length === 0 ? (
          <div className="grid place-items-center gap-4 rounded-2xl border border-white/10 py-24 text-center">
            <p className="font-display text-xl">Nothing here yet.</p>
            <Link to="/shop" className="btn-primary">Browse everything</Link>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
            {products.map((product, i) => <ProductCard key={product._id} product={product} index={i} onQuickAdd={quickAdd} />)}
          </div>
        )}
      </div>
    </div>
  );
}
