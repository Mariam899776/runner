import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import * as account from '../services/account.js';
import { useAuth } from './AuthContext.jsx';
import { useToast } from './ToastContext.jsx';

const CartContext = createContext(null);
const GUEST_KEY = 'runner.cart.v1';

const readGuest = () => {
  try {
    const raw = localStorage.getItem(GUEST_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch { return []; }
};

export function CartProvider({ children }) {
  const { user } = useAuth();
  const toast = useToast();
  const [items, setItems] = useState(readGuest);
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);
  const [coupon, setCoupon] = useState(null);

  const persistGuest = (next) => {
    setItems(next);
    try { localStorage.setItem(GUEST_KEY, JSON.stringify(next)); } catch { /* private mode */ }
  };

  // On sign-in the guest cart is merged into the server cart once.
  useEffect(() => {
    if (!user) return;
    const guest = readGuest();
    setLoading(true);
    const sync = async () => {
      try {
        if (guest.length) await account.mergeGuestCart(guest);
        localStorage.removeItem(GUEST_KEY);
        const res = await account.getCart();
        setItems(res.data.items);
      } catch {
        // fall back to the local cart if the merge fails
      } finally {
        setLoading(false);
      }
    };
    sync();
  }, [user]);

  const add = useCallback(async (product, color, size, qty = 1) => {
    if (!color || !size) {
      toast.error('Pick a colour and a size first.');
      return false;
    }
    if (user) {
      try {
        const res = await account.addToCart({ productId: product._id || product.id, color, size, qty });
        setItems(res.data.items);
        setOpen(true);
        toast.success(`${product.name} added to your bag.`);
        return true;
      } catch (err) {
        toast.error(err.message);
        return false;
      }
    }
    const key = `${product._id || product.id}|${color}|${size}`;
    const next = [...items];
    const existing = next.find((i) => `${i.productId}|${i.color}|${i.size}` === key);
    if (existing) existing.qty = Math.min(10, existing.qty + qty);
    else {
      next.push({
        productId: product._id || product.id,
        slug: product.slug,
        name: product.name,
        image: product.images?.[0],
        color,
        size,
        qty,
        price: product.discountPrice || product.price,
      });
    }
    persistGuest(next);
    setOpen(true);
    toast.success(`${product.name} added to your bag.`);
    return true;
  }, [items, user, toast]);

  const updateQty = useCallback(async (item, qty) => {
    if (user) {
      try {
        const res = await account.updateCartItem(item.id, qty);
        setItems(res.data.items);
      } catch (err) { toast.error(err.message); }
      return;
    }
    const next = items
      .map((i) => (`${i.productId}|${i.color}|${i.size}` === `${item.productId}|${item.color}|${item.size}` ? { ...i, qty } : i))
      .filter((i) => i.qty > 0);
    persistGuest(next);
  }, [items, user, toast]);

  const remove = useCallback(async (item) => {
    if (user) {
      try {
        const res = await account.removeCartItem(item.id);
        setItems(res.data.items);
      } catch (err) { toast.error(err.message); }
      return;
    }
    persistGuest(items.filter((i) => `${i.productId}|${i.color}|${i.size}` !== `${item.productId}|${item.color}|${item.size}`));
  }, [items, user, toast]);

  const clear = useCallback(async () => {
    if (user) await account.clearCart().catch(() => {});
    setCoupon(null);
    persistGuest([]);
  }, [user]);

  const subtotal = items.reduce((sum, i) => sum + i.price * i.qty, 0);
  const count = items.reduce((sum, i) => sum + i.qty, 0);
  const discount = coupon ? Math.min(coupon.discount || 0, subtotal) : 0;

  const value = useMemo(() => ({
    items, count, subtotal, discount, coupon, setCoupon, loading,
    open, setOpen, add, updateQty, remove, clear,
  }), [items, count, subtotal, discount, coupon, loading, open, add, updateQty, remove, clear]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export const useCart = () => {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart needs CartProvider');
  return ctx;
};
