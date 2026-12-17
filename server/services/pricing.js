/** Money is stored in cents everywhere; the client only ever sends ids and quantities. */
export const STANDARD_SHIPPING = 599;
export const EXPRESS_SHIPPING = 1499;
export const FREE_SHIPPING_OVER = 15000;

export function shippingFor(subtotal, method = 'standard') {
  if (method === 'express') return EXPRESS_SHIPPING;
  return subtotal >= FREE_SHIPPING_OVER ? 0 : STANDARD_SHIPPING;
}

export function totalsFor({ items, coupon, deliveryMethod }) {
  const subtotal = items.reduce((sum, item) => sum + item.price * item.qty, 0);
  const discount = coupon ? coupon.amountFor(subtotal) : 0;
  const shippingFee = shippingFor(subtotal - discount, deliveryMethod);
  const total = Math.max(0, subtotal - discount + shippingFee);
  return { subtotal, discount, shippingFee, total };
}

export const formatMoney = (cents, currency = 'USD') =>
  new Intl.NumberFormat('en-US', { style: 'currency', currency }).format((cents || 0) / 100);
