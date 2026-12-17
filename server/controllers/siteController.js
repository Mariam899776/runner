import Subscriber from '../models/Subscriber.js';
import Message from '../models/Message.js';
import Promotion from '../models/Promotion.js';
import Coupon from '../models/Coupon.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { created, ok } from '../utils/respond.js';
import { z } from 'zod';

export const subscribeSchema = z.object({
  email: z.string().trim().toLowerCase().email('That email does not look right.').max(120),
  source: z.string().trim().max(40).optional(),
});

export const subscribe = asyncHandler(async (req, res) => {
  const { email, source } = req.body;
  await Subscriber.updateOne({ email }, { $set: { active: true, source: source || 'footer' } }, { upsert: true });
  return created(res, { message: 'You are on the list.' });
});

export const contactSchema = z.object({
  name: z.string().trim().min(2).max(80),
  email: z.string().trim().toLowerCase().email().max(120),
  subject: z.string().trim().max(120).optional().or(z.literal('')),
  body: z.string().trim().min(4, 'Tell us a little more.').max(2000),
});

export const contact = asyncHandler(async (req, res) => {
  const message = await Message.create(req.body);
  return created(res, { message: 'Thanks, we will get back to you.', id: message._id });
});

export const activePromotions = asyncHandler(async (req, res) => {
  const now = new Date();
  const promotions = await Promotion.find({
    active: true,
    $and: [
      { $or: [{ startsAt: { $exists: false } }, { startsAt: null }, { startsAt: { $lte: now } }] },
      { $or: [{ endsAt: { $exists: false } }, { endsAt: null }, { endsAt: { $gte: now } }] },
    ],
  }).sort({ createdAt: -1 }).limit(6);
  return ok(res, { promotions });
});

/** Public list of live coupon codes for the banner (values only, no usage data). */
export const publicCoupons = asyncHandler(async (req, res) => {
  const now = new Date();
  const coupons = await Coupon.find({
    active: true,
    $or: [{ expiresAt: { $exists: false } }, { expiresAt: null }, { expiresAt: { $gte: now } }],
  }).select('code type value minSubtotal description').limit(5);
  return ok(res, { coupons });
});

export const health = asyncHandler(async (req, res) => {
  const mongoose = (await import('mongoose')).default;
  const configured = Boolean(process.env.MONGODB_URI);
  const state = mongoose.connection.readyState === 1 ? 'connected' : (configured ? 'disconnected' : 'not_configured');
  return ok(res, {
    status: configured ? 'ok' : 'unconfigured',
    db: state,
    time: new Date().toISOString(),
  });
});
