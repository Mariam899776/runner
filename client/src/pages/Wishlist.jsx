import { Heart } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useWishlist } from '../context/WishlistContext.jsx';
import ProductCard from '../components/ProductCard.jsx';
import { useCart } from '../context/CartContext.jsx';
import { useToast } from '../context/ToastContext.jsx';

export default function Wishlist() {
  const { products } = useWishlist();
  const { add } = useCart();
  const toast = useToast();

  const quickAdd = async (product) => {
    const size = product.variants?.find((v) => v.stock > 0)?.size;
    if (!size) { toast.error('That shoe is sold out.'); return; }
    await add(product, product.colors?.[0]?.name, size, 1);
  };

  return (
    <div className="shell py-12">
      <p className="eyebrow">Saved</p>
      <h1 className="mt-2 font-display text-4xl">Your wishlist</h1>
      {products.length === 0 ? (
        <div className="mt-10 grid place-items-center gap-4 rounded-2xl border border-white/10 py-24 text-center">
          <Heart width={34} height={34} className="text-white/25" />
          <p className="font-display text-xl">Nothing saved yet.</p>
          <Link to="/shop" className="btn-primary">Browse the collection</Link>
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
          {products.map((p, i) => <ProductCard key={p._id || p.id} product={p} index={i} onQuickAdd={quickAdd} />)}
        </div>
      )}
    </div>
  );
}
