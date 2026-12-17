import Order from '../models/Order.js';
import User from '../models/User.js';
import Product from '../models/Product.js';
import Coupon from '../models/Coupon.js';
import Cart from '../models/Cart.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { ok, created } from '../utils/respond.js';
import { badRequest, conflict, forbidden, notFound } from '../utils/ApiError.js';
import { shippingFor } from '../services/pricing.js';
import { sendMail, orderConfirmation } from '../services/mailer.js';
import { z } from 'zod';

export const checkoutSchema = z.object({
  items: z.array(z.object({
    productId: z.string().min(1),
    color: z.string().trim().min(1).max(40),
    size: z.string().trim().min(1).max(8),
    qty: z.number().int().min(1).max(10),
  })).min(1, 'Your cart is empty.').max(30),
  customer: z.object({
    name: z.string().trim().min(2).max(80),
    email: z.string().trim().toLowerCase().email(),
    phone: z.string().trim().min(6).max(24),
  }),
  shippingAddress: z.object({
    country: z.string().trim().min(2).max(60),
    city: z.string().trim().min(2).max(60),
    area: z.string().trim().max(60).optional().or(z.literal('')),
    address: z.string().trim().min(5).max(240),
    building: z.string().trim().max(20).optional().or(z.literal('')),
    apartment: z.string().trim().max(20).optional().or(z.literal('')),
    instructions: z.string().trim().max(240).optional().or(z.literal('')),
  }),
  deliveryMethod: z.enum(['standard', 'express']).default('standard'),
  paymentMethod: z.enum(['cod', 'stripe']).default('cod'),
  couponCode: z.string().trim().max(30).optional().or(z.literal('')),
  saveAddress: z.boolean().optional(),
});

/** Links a guest order to an account with the same email, when one exists. */
async function ownerFor(email) {
  if (!email) return undefined;
  const user = await User.findOne({ email: String(email).toLowerCase() }).select('_id');
  return user?._id;
}

/** Takes stock only if it is there, in one atomic update per line. */
async function reserveStock(line) {
  const result = await Product.updateOne(
    {
      _id: line.productId,
      active: true,
      variants: { $elemMatch: { size: line.size, color: line.color, stock: { $gte: line.qty } } },
    },
    { $inc: { 'variants.$[v].stock': -line.qty, soldCount: line.qty } },
    { arrayFilters: [{ 'v.size': line.size, 'v.color': line.color }] }
  );
  return result.modifiedCount === 1;
}

async function releaseStock(line) {
  await Product.updateOne(
    { _id: line.productId },
    { $inc: { 'variants.$[v].stock': line.qty, soldCount: -line.qty } },
    { arrayFilters: [{ 'v.size': line.size, 'v.color': line.color }] }
  );
}

export const createOrder = asyncHandler(async (req, res) => {
  const { items, customer, shippingAddress, deliveryMethod, paymentMethod, couponCode, saveAddress } = req.body;

  if (paymentMethod === 'stripe') {
    if (!process.env.STRIPE_SECRET_KEY) {
      throw badRequest('Card payment is not configured on this store yet. Choose cash on delivery.');
    }
    throw badRequest('Card orders are created through /api/payments/intent, not this endpoint.');
  }

  const wanted = new Map();
  for (const item of items) {
    const key = `${item.productId}|${item.color}|${item.size}`;
    const prev = wanted.get(key);
    wanted.set(key, { ...item, qty: (prev ? prev.qty : 0) + item.qty });
  }
  const lines = [...wanted.values()];

  const products = await Product.find({ _id: { $in: lines.map((l) => l.productId) }, active: true })
    .select('name slug images price discountPrice currency variants');
  const byId = new Map(products.map((p) => [String(p._id), p]));

  const orderItems = [];
  for (const line of lines) {
    const product = byId.get(String(line.productId));
    if (!product) throw conflict('One of those shoes is no longer available.');
    const variant = product.variants.find((v) => v.size === line.size && v.color === line.color);
    if (!variant) throw conflict(`${product.name} does not come in ${line.color}, size ${line.size}.`);
    orderItems.push({
      product: product._id,
      name: product.name,
      slug: product.slug,
      image: product.images?.[0],
      color: line.color,
      size: line.size,
      qty: line.qty,
      price: product.discountPrice || product.price,
    });
  }

  let coupon = null;
  if (couponCode) {
    coupon = await Coupon.findOne({ code: String(couponCode).toUpperCase() });
    if (!coupon) throw badRequest('That discount code is not valid.');
    const subtotalPreview = orderItems.reduce((sum, i) => sum + i.price * i.qty, 0);
    const usable = coupon.isUsable(subtotalPreview);
    if (!usable.ok) throw badRequest(usable.reason);
  }

  const subtotal = orderItems.reduce((sum, i) => sum + i.price * i.qty, 0);
  const discount = coupon ? coupon.amountFor(subtotal) : 0;
  const shippingFee = shippingFor(subtotal - discount, deliveryMethod);
  const total = Math.max(0, subtotal - discount + shippingFee);

  const reserved = [];
  for (const line of lines) {
    const got = await reserveStock(line);
    if (!got) {
      for (const done of reserved) await releaseStock(done);
      const product = byId.get(String(line.productId));
      throw conflict(`${product?.name || 'That shoe'} in ${line.color}, size ${line.size} just sold out.`);
    }
    reserved.push(line);
  }

  let order;
  try {
    order = await Order.create({
      user: req.user ? req.user._id : await ownerFor(customer.email),
      customer,
      shippingAddress,
      items: orderItems,
      deliveryMethod,
      shippingFee,
      subtotal,
      discount,
      couponCode: coupon ? coupon.code : undefined,
      total,
      paymentMethod,
      status: 'pending',
      statusHistory: [{ status: 'pending', note: 'Order placed' }],
    });
  } catch (err) {
    for (const done of reserved) await releaseStock(done);
    throw err;
  }

  if (coupon) await Coupon.updateOne({ _id: coupon._id }, { $inc: { usedCount: 1 } });

  if (req.user) {
    await Cart.updateOne({ user: req.user._id }, { $set: { items: [] } });
    if (saveAddress) {
      const isFirst = req.user.addresses.length === 0;
      req.user.addresses.push({
        ...shippingAddress, fullName: customer.name, phone: customer.phone, label: 'Delivery', isDefault: isFirst,
      });
      await req.user.save({ validateBeforeSave: false });
    }
  }

  const mail = orderConfirmation(order);
  const delivery = await sendMail({ to: order.customer.email, ...mail });

  return created(res, {
    order: {
      id: order._id,
      orderNumber: order.orderNumber,
      status: order.status,
      paymentMethod: order.paymentMethod,
      paymentStatus: order.paymentStatus,
      subtotal: order.subtotal,
      discount: order.discount,
      shippingFee: order.shippingFee,
      total: order.total,
      items: order.items,
      customer: order.customer,
      shippingAddress: order.shippingAddress,
      createdAt: order.createdAt,
    },
    emailSent: delivery.sent,
    emailNote: delivery.sent ? undefined : 'Email notifications are not configured on this store yet.',
  });
});

export const myOrders = asyncHandler(async (req, res) => {
  // Orders placed as a guest with the same email belong to the account too.
  const orders = await Order.find({
    $or: [{ user: req.user._id }, { 'customer.email': req.user.email }],
  }).sort({ createdAt: -1 }).limit(50);
  return ok(res, { orders });
});

export const getOrder = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id);
  if (!order) throw notFound('Order not found.');
  const owns = req.user && order.user && String(order.user) === String(req.user._id);
  const isAdmin = req.user?.role === 'admin';
  if (!owns && !isAdmin) throw forbidden('That order is not yours.');
  return ok(res, { order });
});

export const trackOrder = asyncHandler(async (req, res) => {
  const { orderNumber, email } = req.validatedQuery || {};
  const order = await Order.findOne({
    orderNumber: String(orderNumber || '').toUpperCase(),
    'customer.email': String(email || '').toLowerCase(),
  }).select('orderNumber status statusHistory items total createdAt trackingNumber customer.name');
  if (!order) throw notFound('No order matches that number and email.');
  return ok(res, { order });
});

export const cancelOrder = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id);
  if (!order) throw notFound('Order not found.');
  const owns = req.user && order.user && String(order.user) === String(req.user._id);
  if (!owns && req.user.role !== 'admin') throw forbidden('That order is not yours.');
  if (['shipped', 'delivered'].includes(order.status)) throw badRequest('That order has already shipped.');
  if (order.status === 'cancelled') throw badRequest('That order is already cancelled.');

  for (const item of order.items) {
    await releaseStock({ productId: item.product, size: item.size, color: item.color, qty: item.qty });
  }
  order.status = 'cancelled';
  order.cancelledAt = new Date();
  order.statusHistory.push({ status: 'cancelled', note: 'Cancelled', by: String(req.user._id) });
  await order.save();

  return ok(res, { order });
});

export const validateCoupon = asyncHandler(async (req, res) => {
  const { code, subtotal } = req.body;
  const coupon = await Coupon.findOne({ code: String(code || '').toUpperCase() });
  if (!coupon) throw badRequest('That discount code is not valid.');
  const usable = coupon.isUsable(Number(subtotal) || 0);
  if (!usable.ok) throw badRequest(usable.reason);
  return ok(res, {
    code: coupon.code,
    type: coupon.type,
    value: coupon.value,
    discount: coupon.amountFor(Number(subtotal) || 0),
    description: coupon.description,
  });
});
