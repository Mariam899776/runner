import Cart from '../models/Cart.js';
import Product from '../models/Product.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { ok, created } from '../utils/respond.js';
import { badRequest, notFound } from '../utils/ApiError.js';
import { z } from 'zod';

export const addSchema = z.object({
  productId: z.string().min(1),
  color: z.string().trim().min(1).max(40),
  size: z.string().trim().min(1).max(8),
  qty: z.number().int().min(1).max(10).default(1),
});
export const updateSchema = z.object({ qty: z.number().int().min(0).max(10) });

const shape = async (cart) => {
  await cart.populate({ path: 'items.product', select: 'name slug images price discountPrice colors variants currency' });
  const items = cart.items
    .filter((item) => item.product)
    .map((item) => {
      const variant = item.product.variants.find((v) => v.size === item.size && v.color === item.color);
      return {
        id: item._id,
        productId: item.product._id,
        slug: item.product.slug,
        name: item.product.name,
        image: item.product.images?.[0] || null,
        color: item.color,
        size: item.size,
        qty: item.qty,
        price: item.product.discountPrice || item.product.price,
        currency: item.product.currency || 'USD',
        stock: variant ? variant.stock : 0,
      };
    });
  const subtotal = items.reduce((sum, i) => sum + i.price * i.qty, 0);
  return { items, subtotal };
};

const getOrCreate = async (userId) => (await Cart.findOne({ user: userId })) || new Cart({ user: userId, items: [] });

export const getCart = asyncHandler(async (req, res) => {
  const cart = await getOrCreate(req.user._id);
  return ok(res, await shape(cart));
});

export const addToCart = asyncHandler(async (req, res) => {
  const { productId, color, size, qty } = req.body;
  const product = await Product.findOne({ _id: productId, active: true });
  if (!product) throw notFound('That product is no longer available.');

  const variant = product.variants.find((v) => v.size === size && v.color === color);
  if (!variant) throw badRequest('That colour and size combination does not exist.');
  if (variant.stock < 1) throw badRequest('That size just sold out.');

  const cart = await getOrCreate(req.user._id);
  const existing = cart.items.find((i) => String(i.product) === String(product._id) && i.size === size && i.color === color);
  if (existing) existing.qty = Math.min(10, existing.qty + qty, variant.stock);
  else cart.items.push({ product: product._id, color, size, qty: Math.min(qty, variant.stock) });
  await cart.save();
  return created(res, await shape(cart));
});

export const updateCartItem = asyncHandler(async (req, res) => {
  const cart = await getOrCreate(req.user._id);
  const item = cart.items.id(req.params.itemId);
  if (!item) throw notFound('That item is not in your cart.');
  if (req.body.qty === 0) item.deleteOne();
  else item.qty = req.body.qty;
  await cart.save();
  return ok(res, await shape(cart));
});

export const removeCartItem = asyncHandler(async (req, res) => {
  const cart = await getOrCreate(req.user._id);
  const item = cart.items.id(req.params.itemId);
  if (!item) throw notFound('That item is not in your cart.');
  item.deleteOne();
  await cart.save();
  return ok(res, await shape(cart));
});

export const clearCart = asyncHandler(async (req, res) => {
  const cart = await getOrCreate(req.user._id);
  cart.items = [];
  await cart.save();
  return ok(res, await shape(cart));
});
