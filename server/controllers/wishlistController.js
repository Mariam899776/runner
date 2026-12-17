import Wishlist from '../models/Wishlist.js';
import Product from '../models/Product.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { ok } from '../utils/respond.js';
import { badRequest, notFound } from '../utils/ApiError.js';

const POPULATE = { path: 'products', select: 'name slug images price discountPrice rating numReviews colors variants active' };

export const getWishlist = asyncHandler(async (req, res) => {
  const list = (await Wishlist.findOne({ user: req.user._id }).populate(POPULATE)) || { products: [] };
  return ok(res, { products: list.products.filter(Boolean) });
});

export const addToWishlist = asyncHandler(async (req, res) => {
  const { productId } = req.body;
  const product = await Product.findOne({ _id: productId, active: true }).select('_id');
  if (!product) throw notFound('That product is no longer available.');

  const list = (await Wishlist.findOne({ user: req.user._id })) || new Wishlist({ user: req.user._id, products: [] });
  if (!list.products.some((p) => String(p) === String(product._id))) list.products.push(product._id);
  await list.save();
  await list.populate(POPULATE);
  return ok(res, { products: list.products });
});

export const removeFromWishlist = asyncHandler(async (req, res) => {
  const { productId } = req.params;
  if (!productId) throw badRequest('Which product?');
  const list = await Wishlist.findOne({ user: req.user._id });
  if (!list) return ok(res, { products: [] });
  list.products = list.products.filter((p) => String(p) !== String(productId));
  await list.save();
  await list.populate(POPULATE);
  return ok(res, { products: list.products });
});
