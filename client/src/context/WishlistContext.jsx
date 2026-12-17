import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import * as account from '../services/account.js';
import { useAuth } from './AuthContext.jsx';
import { useToast } from './ToastContext.jsx';

const WishlistContext = createContext(null);
const GUEST_KEY = 'runner.wishlist.v1';

const readGuest = () => {
  try { return JSON.parse(localStorage.getItem(GUEST_KEY) || '[]'); } catch { return []; }
};

export function WishlistProvider({ children }) {
  const { user } = useAuth();
  const toast = useToast();
  const [products, setProducts] = useState(readGuest);

  useEffect(() => {
    if (!user) return;
    account.getWishlist()
      .then((res) => setProducts(res.data.products))
      .catch(() => {});
  }, [user]);

  const has = useCallback((id) => products.some((p) => String(p._id || p.id || p) === String(id)), [products]);

  const toggle = useCallback(async (product) => {
    const id = product._id || product.id;
    if (user) {
      try {
        const res = has(id)
          ? await account.removeWishlist(id)
          : await account.addWishlist(id);
        setProducts(res.data.products);
        toast.success(has(id) ? 'Removed from wishlist.' : 'Saved to wishlist.');
      } catch (err) { toast.error(err.message); }
      return;
    }
    const next = has(id) ? products.filter((p) => String(p._id || p.id || p) !== String(id)) : [...products, product];
    setProducts(next);
    try { localStorage.setItem(GUEST_KEY, JSON.stringify(next)); } catch { /* private mode */ }
    toast.success(has(id) ? 'Removed from wishlist.' : 'Saved to wishlist.');
  }, [products, user, has, toast]);

  const value = useMemo(() => ({ products, count: products.length, has, toggle }), [products, has, toggle]);
  return <WishlistContext.Provider value={value}>{children}</WishlistContext.Provider>;
}

export const useWishlist = () => useContext(WishlistContext);
