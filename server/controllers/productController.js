import mongoose from 'mongoose';
import Product from '../models/Product.js';
import Category from '../models/Category.js';
import Brand from '../models/Brand.js';
import Review from '../models/Review.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { ok, page } from '../utils/respond.js';
import { notFound } from '../utils/ApiError.js';
import { resolveCategoryFilter } from '../utils/category-filter.js';

const SORTS = {
  featured: { featured: -1, createdAt: -1 },
  newest: { createdAt: -1 },
  'price-asc': { price: 1 },
  'price-desc': { price: -1 },
  'best-selling': { soldCount: -1 },
  rating: { rating: -1, numReviews: -1 },
};

const POPULATE = [
  { path: 'brand', select: 'name slug' },
  { path: 'category', select: 'name slug' },
];

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/** Builds the query from validated params only: no raw object goes into Mongo. */
function buildQuery(params) {
  const filter = { active: true };

  if (params.brand) filter.brand = params.brand;
  if (params.gender && params.gender !== 'all') filter.gender = params.gender;
  if (params.color) filter['colors.name'] = new RegExp(`^${escapeRegex(params.color)}$`, 'i');
  if (params.size) filter['variants.size'] = String(params.size);
  if (params.rating) filter.rating = { $gte: Number(params.rating) };
  if (params.available === 'in-stock') filter['variants.stock'] = { $gt: 0 };
  if (params.onSale === 'true' || params.onSale === true) filter.discountPrice = { $gt: 0, $ne: null };
  if (params.minPrice || params.maxPrice) {
    filter.price = {};
    if (params.minPrice) filter.price.$gte = Number(params.minPrice);
    if (params.maxPrice) filter.price.$lte = Number(params.maxPrice);
  }
  if (params.q) {
    const term = new RegExp(escapeRegex(String(params.q).slice(0, 60)), 'i');
    filter.$or = [{ name: term }, { description: term }, { tags: term }];
  }
  return filter;
}

export const listProducts = asyncHandler(async (req, res) => {
  const params = req.validatedQuery || {};
  const filter = buildQuery(params);
  // A category can arrive as a Mongo id (filter panel) or a slug (shop links).
  const categoryFilter = await resolveCategoryFilter(params.category);
  if (categoryFilter) filter.category = categoryFilter._id;
  const limit = Math.min(Number(params.limit) || 12, 48);
  const pageNum = Math.max(Number(params.page) || 1, 1);
  const sort = SORTS[params.sort] || SORTS.featured;

  const [items, total] = await Promise.all([
    Product.find(filter).populate(POPULATE).sort(sort).skip((pageNum - 1) * limit).limit(limit),
    Product.countDocuments(filter),
  ]);

  return page(res, items, {
    total,
    page: pageNum,
    limit,
    pages: Math.max(1, Math.ceil(total / limit)),
    hasMore: pageNum * limit < total,
  });
});

export const getProduct = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const query = mongoose.isValidObjectId(id) ? { _id: id } : { slug: id };
  const product = await Product.findOne({ ...query, active: true }).populate(POPULATE);
  if (!product) throw notFound('That shoe is not in the shop.');

  const reviews = await Review.find({ product: product._id, status: 'approved' })
    .sort({ createdAt: -1 })
    .limit(20)
    .select('name rating title body verifiedPurchase createdAt');

  return ok(res, { product, reviews });
});

export const relatedProducts = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const query = mongoose.isValidObjectId(id) ? { _id: id } : { slug: id };
  const product = await Product.findOne(query).select('category gender _id');
  if (!product) throw notFound('That shoe is not in the shop.');

  const related = await Product.find({
    _id: { $ne: product._id },
    active: true,
    $or: [{ category: product.category }, { gender: product.gender }],
  }).populate(POPULATE).sort({ rating: -1 }).limit(8);

  return ok(res, { products: related });
});

export const searchSuggestions = asyncHandler(async (req, res) => {
  const term = String(req.validatedQuery?.q || '').trim();
  if (term.length < 2) return ok(res, { suggestions: [] });
  const rx = new RegExp(escapeRegex(term.slice(0, 40)), 'i');
  const products = await Product.find({ active: true, name: rx })
    .select('name slug images price discountPrice')
    .limit(6);
  const categories = await Category.find({ name: rx }).select('name slug').limit(3);
  return ok(res, { suggestions: { products, categories } });
});

export const listCategories = asyncHandler(async (req, res) => {
  const categories = await Category.find({ active: true }).sort({ order: 1, name: 1 });
  const counts = await Product.aggregate([
    { $match: { active: true } },
    { $group: { _id: '$category', count: { $sum: 1 } } },
  ]);
  const byId = new Map(counts.map((c) => [String(c._id), c.count]));
  return ok(res, {
    categories: categories.map((c) => ({ ...c.toObject(), productCount: byId.get(String(c._id)) || 0 })),
  });
});

export const listBrands = asyncHandler(async (req, res) => {
  const brands = await Brand.find({ active: true }).sort({ name: 1 });
  return ok(res, { brands });
});

/** Facet values the shop filters need, computed from real products. */
export const facets = asyncHandler(async (req, res) => {
  const [colors, sizes, priceRange] = await Promise.all([
    Product.aggregate([
      { $match: { active: true } },
      { $unwind: '$colors' },
      { $group: { _id: '$colors.name', hex: { $first: '$colors.hex' }, count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 16 },
    ]),
    Product.aggregate([
      { $match: { active: true } },
      { $unwind: '$variants' },
      { $group: { _id: '$variants.size', count: { $sum: 1 } } },
    ]),
    Product.aggregate([
      { $match: { active: true } },
      { $group: { _id: null, min: { $min: '$price' }, max: { $max: '$price' } } },
    ]),
  ]);

  const sizeOrder = (s) => Number(String(s).replace(/[^0-9.]/g, '')) || 0;
  return ok(res, {
    colors,
    sizes: sizes.sort((a, b) => sizeOrder(a._id) - sizeOrder(b._id)),
    price: priceRange[0] || { min: 0, max: 0 },
  });
});
