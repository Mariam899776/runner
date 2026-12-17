import Review from '../models/Review.js';
import Product from '../models/Product.js';
import Order from '../models/Order.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { created, ok } from '../utils/respond.js';
import { badRequest, conflict, notFound } from '../utils/ApiError.js';
import { z } from 'zod';

export const reviewSchema = z.object({
  rating: z.number().int().min(1, 'Pick a rating.').max(5),
  title: z.string().trim().max(90).optional().or(z.literal('')),
  body: z.string().trim().min(4, 'Say a little more.').max(1200),
});

export const listReviews = asyncHandler(async (req, res) => {
  const reviews = await Review.find({ product: req.params.productId, status: 'approved' })
    .sort({ createdAt: -1 })
    .limit(50)
    .select('name rating title body verifiedPurchase createdAt');
  return ok(res, { reviews });
});

export const createReview = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.productId).select('_id name');
  if (!product) throw notFound('That product does not exist.');

  const existing = await Review.findOne({ product: product._id, user: req.user._id });
  if (existing) throw conflict('You have already reviewed this shoe.');

  // Verified purchase: the customer must have an order containing this product.
  const purchase = await Order.findOne({
    user: req.user._id,
    status: { $in: ['confirmed', 'processing', 'shipped', 'delivered'] },
    'items.product': product._id,
  }).select('_id');

  const review = await Review.create({
    product: product._id,
    user: req.user._id,
    order: purchase?._id,
    name: req.user.name,
    rating: req.body.rating,
    title: req.body.title || undefined,
    body: req.body.body,
    verifiedPurchase: Boolean(purchase),
    status: 'approved',
  });

  await Review.recalculate(product._id);
  return created(res, { review });
});

export const myReviews = asyncHandler(async (req, res) => {
  const reviews = await Review.find({ user: req.user._id }).populate('product', 'name slug images');
  return ok(res, { reviews });
});
