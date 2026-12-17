import crypto from 'node:crypto';
import mongoose from 'mongoose';
import { withDbRetry } from '../config/db.js';
import Product from '../models/Product.js';
import Category from '../models/Category.js';
import Brand from '../models/Brand.js';
import Order from '../models/Order.js';
import Wishlist from '../models/Wishlist.js';
import Cart from '../models/Cart.js';
import User from '../models/User.js';
import Review from '../models/Review.js';
import Coupon from '../models/Coupon.js';
import Promotion from '../models/Promotion.js';
import Subscriber from '../models/Subscriber.js';
import Message from '../models/Message.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { created, ok, page } from '../utils/respond.js';
import { ApiError, badRequest, notFound } from '../utils/ApiError.js';
import { z } from 'zod';
import slugify from 'slugify';

const slug = (value) => slugify(String(value), { lower: true, strict: true, trim: true }).slice(0, 80);

export const productSchema = z.object({
  name: z.string().trim().min(2).max(120),
  description: z.string().trim().min(10).max(4000),
  shortDescription: z.string().trim().max(240).optional().or(z.literal('')),
  brand: z.string().min(1, 'Pick a brand.'),
  category: z.string().min(1, 'Pick a category.'),
  gender: z.enum(['men', 'women', 'kids', 'unisex']),
  price: z.number().int().min(100).max(1000000),
  discountPrice: z.number().int().min(0).max(1000000).nullable().optional(),
  images: z.array(z.string().trim().max(400)).max(8).default([]),
  model3d: z.object({
    url: z.string().trim().max(400).optional().or(z.literal('')),
    poster: z.string().trim().max(400).optional().or(z.literal('')),
    license: z.string().trim().max(200).optional().or(z.literal('')),
  }).optional(),
  colors: z.array(z.object({
    name: z.string().trim().min(1).max(40),
    hex: z.string().regex(/^#[0-9a-fA-F]{6}$/),
    image: z.string().trim().max(400).optional().or(z.literal('')),
  })).min(1, 'Add at least one colour.').max(8),
  sizes: z.array(z.string().trim().min(1).max(8)).min(1, 'Add at least one size.').max(20),
  variants: z.array(z.object({
    color: z.string().trim().min(1).max(40),
    size: z.string().trim().min(1).max(8),
    stock: z.number().int().min(0).max(100000),
    sku: z.string().trim().max(40).optional().or(z.literal('')),
  })).default([]),
  specs: z.object({
    upper: z.string().trim().max(120).optional(),
    sole: z.string().trim().max(120).optional(),
    weight: z.string().trim().max(60).optional(),
    drop: z.string().trim().max(60).optional(),
    cushioning: z.string().trim().max(60).optional(),
  }).optional(),
  tags: z.array(z.string().trim().max(30)).max(12).default([]),
  featured: z.boolean().default(false),
  newArrival: z.boolean().default(true),
  active: z.boolean().default(true),
});

export const orderUpdateSchema = z.object({
  status: z.enum(['pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled']).optional(),
  paymentStatus: z.enum(['unpaid', 'paid', 'refunded', 'failed']).optional(),
  trackingNumber: z.string().trim().max(40).optional().or(z.literal('')),
  note: z.string().trim().max(200).optional(),
});

export const dashboard = asyncHandler(async (req, res) => {
  const [revenue, orders, products, customers, pending, lowStock, recent, bestSelling] = await withDbRetry(() => Promise.all([
    Order.aggregate([
      { $match: { status: { $in: ['confirmed', 'processing', 'shipped', 'delivered'] } } },
      { $group: { _id: null, total: { $sum: '$total' }, count: { $sum: 1 } } },
    ]),
    Order.countDocuments({}),
    Product.countDocuments({ active: true }),
    User.countDocuments({ role: 'customer' }),
    Order.countDocuments({ status: 'pending' }),
    Product.find({ active: true, 'variants.stock': { $lte: 2 } }).select('name slug variants').limit(8),
    Order.find({}).sort({ createdAt: -1 }).limit(8).select('orderNumber customer total status createdAt'),
    Product.find({ active: true }).sort({ soldCount: -1 }).limit(5).select('name slug soldCount price images'),
  ]));

  return ok(res, {
    revenue: revenue[0]?.total || 0,
    paidOrders: revenue[0]?.count || 0,
    orders,
    products,
    customers,
    pendingOrders: pending,
    lowStock,
    recentOrders: recent,
    bestSelling,
  });
});

export const listOrders = asyncHandler(async (req, res) => {
  const { status, q, page: pageNum = 1, limit = 20 } = req.validatedQuery || {};
  const filter = {};
  if (status && status !== 'all') filter.status = status;
  if (q) {
    const rx = new RegExp(String(q).replace(/[.*+?^${}()|[\]\\]/g, '\\$&').slice(0, 60), 'i');
    filter.$or = [{ orderNumber: rx }, { 'customer.email': rx }, { 'customer.name': rx }];
  }
  const take = Math.min(Number(limit) || 20, 100);
  const [orders, total] = await Promise.all([
    Order.find(filter).sort({ createdAt: -1 }).skip((Number(pageNum) - 1) * take).limit(take),
    Order.countDocuments(filter),
  ]);
  return page(res, orders, { total, page: Number(pageNum), pages: Math.max(1, Math.ceil(total / take)) });
});

/** Removes an order record (test and duplicate cleanup). Admin only. */
export const deleteOrder = asyncHandler(async (req, res) => {
  const order = await Order.findByIdAndDelete(req.params.id);
  if (!order) throw new ApiError(404, 'That order does not exist.');
  return ok(res, { deleted: true });
});

export const updateOrder = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id);
  if (!order) throw notFound('Order not found.');

  const { status, paymentStatus, trackingNumber, note } = req.body;
  if (status && status !== order.status) {
    if (order.status === 'cancelled' && status !== 'cancelled') throw badRequest('A cancelled order cannot be reopened.');
    order.status = status;
    order.statusHistory.push({ status, note: note || `Set by ${req.user.email}`, by: String(req.user._id) });
  }
  if (paymentStatus) order.paymentStatus = paymentStatus;
  if (trackingNumber !== undefined) order.trackingNumber = trackingNumber;
  await order.save();
  return ok(res, { order });
});

export const listCustomers = asyncHandler(async (req, res) => {
  const customers = await User.find({ role: 'customer' })
    .select('name email phone createdAt addresses')
    .sort({ createdAt: -1 })
    .limit(200);
  const spend = await Order.aggregate([
    { $match: { status: { $in: ['confirmed', 'processing', 'shipped', 'delivered'] } } },
    { $group: { _id: '$user', total: { $sum: '$total' }, orders: { $sum: 1 } } },
  ]);
  const byUser = new Map(spend.map((s) => [String(s._id), s]));
  return ok(res, {
    customers: customers.map((c) => ({
      ...c.toObject(),
      orders: byUser.get(String(c._id))?.orders || 0,
      spent: byUser.get(String(c._id))?.total || 0,
    })),
  });
});

/**
 * Removes a customer account (audit and spam cleanup).
 * Refuses to touch admins or the caller, and keeps the order history by detaching it:
 * the orders stay for accounting, with the personal details replaced.
 */
export const deleteCustomer = asyncHandler(async (req, res) => {
  const { id } = req.params;
  if (String(req.user._id) === String(id)) throw new ApiError(400, 'You cannot delete your own account here.');
  const user = await User.findById(id);
  if (!user) throw new ApiError(404, 'That customer does not exist.');
  if (user.role === 'admin') throw new ApiError(400, 'Admin accounts cannot be deleted from the store.');

  const orders = await Order.find({ user: user._id }).select('_id');
  if (orders.length) {
    await Order.updateMany(
      { user: user._id },
      { $set: { user: null, 'customer.name': 'Deleted customer', 'customer.email': `deleted+${user._id}@invalid`, 'customer.phone': '' } }
    );
  }
  await Promise.all([
    Cart.deleteMany({ user: user._id }).catch(() => {}),
    Wishlist.deleteMany({ user: user._id }).catch(() => {}),
    Review.deleteMany({ user: user._id }).catch(() => {}),
  ]);
  await user.deleteOne();
  return ok(res, { deleted: true, ordersKept: orders.length });
});

export const setCustomerRole = asyncHandler(async (req, res) => {
  const { role } = req.body;
  if (!['customer', 'admin'].includes(role)) throw badRequest('Unknown role.');
  const user = await User.findById(req.params.id);
  if (!user) throw notFound('Customer not found.');
  if (String(user._id) === String(req.user._id) && role !== 'admin') {
    throw badRequest('You cannot remove your own admin access.');
  }
  user.role = role;
  await user.save({ validateBeforeSave: false });
  return ok(res, { user: user.toPublic() });
});

export const analytics = asyncHandler(async (req, res) => {
  const days = Math.min(Number(req.validatedQuery?.days) || 30, 180);
  const since = new Date(Date.now() - days * 86400000);

  const [salesByDay, statusMix, byCategory, topProducts, monthly] = await Promise.all([
    Order.aggregate([
      { $match: { createdAt: { $gte: since }, status: { $ne: 'cancelled' } } },
      { $group: { _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } }, total: { $sum: '$total' }, orders: { $sum: 1 } } },
      { $sort: { _id: 1 } },
    ]),
    Order.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
    Order.aggregate([
      { $match: { status: { $ne: 'cancelled' } } },
      { $unwind: '$items' },
      { $lookup: { from: 'products', localField: 'items.product', foreignField: '_id', as: 'product' } },
      { $unwind: { path: '$product', preserveNullAndEmptyArrays: true } },
      { $lookup: { from: 'categories', localField: 'product.category', foreignField: '_id', as: 'category' } },
      { $unwind: { path: '$category', preserveNullAndEmptyArrays: true } },
      { $group: { _id: '$category.name', revenue: { $sum: { $multiply: ['$items.price', '$items.qty'] } }, units: { $sum: '$items.qty' } } },
      { $sort: { revenue: -1 } },
    ]),
    Order.aggregate([
      { $match: { status: { $ne: 'cancelled' } } },
      { $unwind: '$items' },
      { $group: { _id: '$items.name', units: { $sum: '$items.qty' }, revenue: { $sum: { $multiply: ['$items.price', '$items.qty'] } } } },
      { $sort: { units: -1 } },
      { $limit: 8 },
    ]),
    Order.aggregate([
      { $match: { status: { $ne: 'cancelled' } } },
      { $group: { _id: { $dateToString: { format: '%Y-%m', date: '$createdAt' } }, revenue: { $sum: '$total' }, orders: { $sum: 1 } } },
      { $sort: { _id: 1 } },
      { $limit: 12 },
    ]),
  ]);

  return ok(res, { days, salesByDay, statusMix, byCategory, topProducts, monthly });
});

export const listAdminProducts = asyncHandler(async (req, res) => {
  const products = await Product.find({}).populate([
    { path: 'brand', select: 'name slug' },
    { path: 'category', select: 'name slug' },
  ]).sort({ createdAt: -1 });
  return ok(res, { products });
});

export const createProduct = asyncHandler(async (req, res) => {
  const data = { ...req.body };
  data.slug = slug(data.name);
  const existing = await Product.findOne({ slug: data.slug });
  if (existing) data.slug = `${data.slug}-${Date.now().toString(36).slice(-4)}`;
  if (!data.variants?.length) {
    data.variants = [];
    for (const color of data.colors) {
      for (const size of data.sizes) data.variants.push({ color: color.name, size, stock: 0 });
    }
  }
  const product = await Product.create(data);
  return created(res, { product });
});

export const updateProduct = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (!product) throw notFound('Product not found.');
  Object.assign(product, req.body);
  if (req.body.name && !req.body.slug) product.slug = slug(req.body.name);
  await product.save();
  return ok(res, { product });
});

export const deleteProduct = asyncHandler(async (req, res) => {
  const product = await Product.findByIdAndUpdate(req.params.id, { active: false }, { new: true });
  if (!product) throw notFound('Product not found.');
  return ok(res, { product, message: 'Product archived. Existing orders keep their history.' });
});

export const listReviewsAdmin = asyncHandler(async (req, res) => {
  const reviews = await Review.find({})
    .populate('product', 'name slug')
    .populate('user', 'name email')
    .sort({ createdAt: -1 })
    .limit(200);
  return ok(res, { reviews });
});

export const moderateReview = asyncHandler(async (req, res) => {
  const { status } = req.body;
  if (!['approved', 'rejected', 'pending'].includes(status)) throw badRequest('Unknown review status.');
  const review = await Review.findByIdAndUpdate(req.params.id, { status }, { new: true });
  if (!review) throw notFound('Review not found.');
  await Review.recalculate(review.product);
  return ok(res, { review });
});

export const couponSchema = z.object({
  code: z.string().trim().min(2).max(30),
  type: z.enum(['percent', 'fixed']),
  value: z.number().int().min(1).max(100000),
  minSubtotal: z.number().int().min(0).max(1000000).default(0),
  maxUses: z.number().int().min(0).max(100000).default(0),
  expiresAt: z.string().datetime().optional().or(z.literal('')),
  description: z.string().trim().max(160).optional().or(z.literal('')),
  active: z.boolean().default(true),
});

export const listCoupons = asyncHandler(async (req, res) => ok(res, { coupons: await Coupon.find({}).sort({ createdAt: -1 }) }));

export const createCoupon = asyncHandler(async (req, res) => {
  const data = { ...req.body, code: req.body.code.toUpperCase() };
  if (data.expiresAt) data.expiresAt = new Date(data.expiresAt);
  const coupon = await Coupon.create(data);
  return created(res, { coupon });
});

export const updateCoupon = asyncHandler(async (req, res) => {
  const data = { ...req.body };
  if (data.expiresAt) data.expiresAt = new Date(data.expiresAt);
  const coupon = await Coupon.findByIdAndUpdate(req.params.id, data, { new: true, runValidators: true });
  if (!coupon) throw notFound('Coupon not found.');
  return ok(res, { coupon });
});

export const deleteCoupon = asyncHandler(async (req, res) => {
  await Coupon.findByIdAndDelete(req.params.id);
  return ok(res, { message: 'Coupon removed.' });
});

export const promotionSchema = z.object({
  title: z.string().trim().min(2).max(90),
  subtitle: z.string().trim().max(160).optional().or(z.literal('')),
  code: z.string().trim().max(30).optional().or(z.literal('')),
  ctaLabel: z.string().trim().max(40).optional().or(z.literal('')),
  ctaHref: z.string().trim().max(200).optional().or(z.literal('')),
  placement: z.enum(['topbar', 'hero', 'banner']).default('banner'),
  startsAt: z.string().datetime().optional().or(z.literal('')),
  endsAt: z.string().datetime().optional().or(z.literal('')),
  active: z.boolean().default(true),
});

export const listPromotions = asyncHandler(async (req, res) => ok(res, { promotions: await Promotion.find({}).sort({ createdAt: -1 }) }));

export const createPromotion = asyncHandler(async (req, res) => {
  const data = { ...req.body };
  if (data.startsAt) data.startsAt = new Date(data.startsAt);
  if (data.endsAt) data.endsAt = new Date(data.endsAt);
  const promotion = await Promotion.create(data);
  return created(res, { promotion });
});

export const updatePromotion = asyncHandler(async (req, res) => {
  const data = { ...req.body };
  if (data.startsAt) data.startsAt = new Date(data.startsAt);
  if (data.endsAt) data.endsAt = new Date(data.endsAt);
  const promotion = await Promotion.findByIdAndUpdate(req.params.id, data, { new: true, runValidators: true });
  if (!promotion) throw notFound('Promotion not found.');
  return ok(res, { promotion });
});

export const inventory = asyncHandler(async (req, res) => {
  const products = await Product.find({ active: true }).select('name slug variants images').sort({ name: 1 });
  return ok(res, {
    products,
    lowStock: products.filter((p) => p.variants.some((v) => v.stock <= 2)),
  });
});

export const updateStock = asyncHandler(async (req, res) => {
  const { productId, variantId, stock } = req.body;
  const product = await Product.findById(productId);
  if (!product) throw notFound('Product not found.');
  const variant = product.variants.id(variantId);
  if (!variant) throw notFound('That size and colour is not on this product.');
  variant.stock = Math.max(0, Math.min(100000, Number(stock) || 0));
  await product.save();
  return ok(res, { product });
});

/**
 * Signs a direct browser-to-Cloudinary upload so the API secret stays on the
 * server. Without keys this answers 503 instead of pretending to work.
 */
export const signUpload = asyncHandler(async (req, res) => {
  const cloud = process.env.CLOUDINARY_CLOUD_NAME;
  const key = process.env.CLOUDINARY_API_KEY;
  const secret = process.env.CLOUDINARY_API_SECRET;
  if (!cloud || !key || !secret) {
    throw new ApiError(503, 'Image uploads need CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY and CLOUDINARY_API_SECRET. Product images can still be set by URL.');
  }
  const folder = req.body?.folder === 'models' ? 'runner/models' : 'runner/products';
  const timestamp = Math.round(Date.now() / 1000);
  const signature = crypto.createHash('sha1').update(`folder=${folder}&timestamp=${timestamp}${secret}`).digest('hex');
  return ok(res, { cloudName: cloud, apiKey: key, timestamp, folder, signature });
});

export const settings = asyncHandler(async (req, res) => {
  const [products, orders, customers, coupons, messages, subscribers] = await withDbRetry(() => Promise.all([
    Product.countDocuments({}),
    Order.countDocuments({}),
    User.countDocuments({ role: 'customer' }),
    Coupon.countDocuments({}),
    Message.countDocuments({}),
    Subscriber.countDocuments({}),
  ]));
  return ok(res, {
    storeName: 'RUNNER',
    currency: 'USD',
    environment: process.env.VERCEL_ENV || process.env.NODE_ENV || 'development',
    integrations: {
      'card payments (Stripe)': { configured: Boolean(process.env.STRIPE_SECRET_KEY && process.env.STRIPE_WEBHOOK_SECRET) },
      'email (SMTP)': { configured: Boolean(process.env.SMTP_HOST && process.env.SMTP_USER) },
      'image uploads (Cloudinary)': { configured: Boolean(process.env.CLOUDINARY_CLOUD_NAME && process.env.CLOUDINARY_API_KEY) },
      'database (MongoDB)': { configured: Boolean(process.env.MONGODB_URI) },
    },
    counts: { products, orders, customers, coupons, messages, subscribers },
  });
});

export const listMessages = asyncHandler(async (req, res) => {
  const [messages, subscribers] = await Promise.all([
    Message.find({}).sort({ createdAt: -1 }).limit(100),
    Subscriber.countDocuments({ active: true }),
  ]);
  return ok(res, { messages, subscribers });
});

export const categorySchema = z.object({
  name: z.string().trim().min(2).max(60),
  description: z.string().trim().max(400).optional().or(z.literal('')),
  image: z.string().trim().max(400).optional().or(z.literal('')),
  kind: z.enum(['sport', 'lifestyle', 'collection']).default('sport'),
  order: z.number().int().min(0).max(999).default(0),
  active: z.boolean().default(true),
});

export const createCategory = asyncHandler(async (req, res) => {
  const category = await Category.create({ ...req.body, slug: slug(req.body.name) });
  return created(res, { category });
});

export const updateCategory = asyncHandler(async (req, res) => {
  const category = await Category.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
  if (!category) throw notFound('Category not found.');
  return ok(res, { category });
});

export const brandSchema = z.object({
  name: z.string().trim().min(2).max(60),
  description: z.string().trim().max(400).optional().or(z.literal('')),
  logo: z.string().trim().max(400).optional().or(z.literal('')),
  active: z.boolean().default(true),
});

export const createBrand = asyncHandler(async (req, res) => {
  const brand = await Brand.create({ ...req.body, slug: slug(req.body.name) });
  return created(res, { brand });
});

export const updateBrand = asyncHandler(async (req, res) => {
  const brand = await Brand.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
  if (!brand) throw notFound('Brand not found.');
  return ok(res, { brand });
});

export const listAdminCategories = asyncHandler(async (req, res) => ok(res, { categories: await Category.find({}).sort({ order: 1 }) }));
export const listAdminBrands = asyncHandler(async (req, res) => ok(res, { brands: await Brand.find({}).sort({ name: 1 }) }));
