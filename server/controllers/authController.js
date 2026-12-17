import User from '../models/User.js';
import Cart from '../models/Cart.js';
import Wishlist from '../models/Wishlist.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { created, ok } from '../utils/respond.js';
import { badRequest, conflict, notFound, unauthorized } from '../utils/ApiError.js';
import { clearAuthCookie, setAuthCookie, signToken } from '../middleware/auth.js';
import { sendMail, resetEmail } from '../services/mailer.js';
import { z } from 'zod';

export const registerSchema = z.object({
  name: z.string().trim().min(2, 'Use at least 2 characters.').max(80),
  email: z.string().trim().toLowerCase().email('That email does not look right.').max(120),
  password: z.string().min(8, 'Use at least 8 characters.').max(200)
    .refine((v) => /[A-Za-z]/.test(v) && /\d/.test(v), 'Include at least one letter and one number.'),
  phone: z.string().trim().max(24).optional(),
});

export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email('That email does not look right.'),
  password: z.string().min(1, 'Enter your password.').max(200),
});

export const forgotSchema = z.object({ email: z.string().trim().toLowerCase().email() });
export const resetSchema = z.object({
  token: z.string().min(10),
  password: z.string().min(8, 'Use at least 8 characters.').max(200),
});
export const profileSchema = z.object({
  name: z.string().trim().min(2).max(80).optional(),
  phone: z.string().trim().max(24).optional(),
});
export const passwordSchema = z.object({
  currentPassword: z.string().min(1),
  newPassword: z.string().min(8, 'Use at least 8 characters.').max(200)
    .refine((v) => /[A-Za-z]/.test(v) && /\d/.test(v), 'Include at least one letter and one number.'),
});
export const addressSchema = z.object({
  label: z.string().trim().max(40).optional(),
  fullName: z.string().trim().min(2).max(80),
  phone: z.string().trim().min(6).max(24),
  country: z.string().trim().min(2).max(60),
  city: z.string().trim().min(2).max(60),
  area: z.string().trim().max(60).optional(),
  address: z.string().trim().min(5).max(240),
  building: z.string().trim().max(20).optional(),
  apartment: z.string().trim().max(20).optional(),
  instructions: z.string().trim().max(240).optional(),
  isDefault: z.boolean().optional(),
});

export const register = asyncHandler(async (req, res) => {
  const { name, email, password, phone } = req.body;
  const existing = await User.findOne({ email });
  if (existing) throw conflict('That email already has an account. Sign in instead.');

  const user = new User({ name, email, phone });
  await user.setPassword(password);
  await user.save();

  const token = signToken(user);
  setAuthCookie(res, token);
  return created(res, { user: user.toPublic(), token });
});

export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email }).select('+passwordHash');
  // Same work and same answer whether or not the account exists.
  const okPassword = user ? await user.verifyPassword(password) : await User.prototype.verifyPassword.call({ passwordHash: '$2a$12$invalidinvalidinvalidinvalidinvalidinvalidinvalidinvalidinv' }, password);
  if (!user || !okPassword || !user.isActive) throw unauthorized('Email or password is incorrect.');

  user.lastLoginAt = new Date();
  await user.save({ validateBeforeSave: false });

  const token = signToken(user);
  setAuthCookie(res, token);
  return ok(res, { user: user.toPublic(), token });
});

export const logout = asyncHandler(async (req, res) => {
  clearAuthCookie(res);
  return ok(res, { message: 'Signed out.' });
});

export const me = asyncHandler(async (req, res) => ok(res, { user: req.user ? req.user.toPublic() : null }));

export const forgotPassword = asyncHandler(async (req, res) => {
  const { email } = req.body;
  const user = await User.findOne({ email });
  // Always the same answer, so this cannot be used to discover accounts.
  if (user) {
    const token = user.createResetToken();
    await user.save({ validateBeforeSave: false });
    const mail = resetEmail(token);
    const result = await sendMail({ to: user.email, ...mail });
    if (!result.sent) console.info('[auth] reset token created but email was not sent (SMTP not configured)');
  }
  return ok(res, { message: 'If that email has an account, a reset link is on its way.' });
});

export const resetPassword = asyncHandler(async (req, res) => {
  const { token, password } = req.body;
  const hash = User.hashResetToken(token);
  const user = await User.findOne({
    resetTokenHash: hash,
    resetTokenExpires: { $gt: new Date() },
  }).select('+passwordHash +resetTokenHash +resetTokenExpires');
  if (!user) throw badRequest('That reset link is invalid or has expired.');

  await user.setPassword(password);
  user.resetTokenHash = undefined;
  user.resetTokenExpires = undefined;
  await user.save({ validateBeforeSave: false });

  const authToken = signToken(user);
  setAuthCookie(res, authToken);
  return ok(res, { message: 'Password updated.', user: user.toPublic() });
});

export const updateProfile = asyncHandler(async (req, res) => {
  Object.assign(req.user, req.body);
  await req.user.save();
  return ok(res, { user: req.user.toPublic() });
});

export const changePassword = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id).select('+passwordHash');
  const valid = await user.verifyPassword(req.body.currentPassword);
  if (!valid) throw badRequest('Your current password is not right.');
  await user.setPassword(req.body.newPassword);
  await user.save({ validateBeforeSave: false });
  return ok(res, { message: 'Password changed.' });
});

export const addAddress = asyncHandler(async (req, res) => {
  const address = req.body;
  if (address.isDefault) req.user.addresses.forEach((a) => { a.isDefault = false; });
  req.user.addresses.push(address);
  await req.user.save();
  return created(res, { addresses: req.user.addresses });
});

export const updateAddress = asyncHandler(async (req, res) => {
  const address = req.user.addresses.id(req.params.addressId);
  if (!address) throw notFound('That address is not saved on your account.');
  Object.assign(address, req.body);
  if (address.isDefault) req.user.addresses.forEach((a) => { a.isDefault = a._id.equals(address._id); });
  await req.user.save();
  return ok(res, { addresses: req.user.addresses });
});

export const deleteAddress = asyncHandler(async (req, res) => {
  const address = req.user.addresses.id(req.params.addressId);
  if (!address) throw notFound('That address is not saved on your account.');
  address.deleteOne();
  await req.user.save();
  return ok(res, { addresses: req.user.addresses });
});

/** Called after login so a guest cart survives the sign-in. */
export const mergeGuestCart = asyncHandler(async (req, res) => {
  const items = Array.isArray(req.body.items) ? req.body.items.slice(0, 20) : [];
  if (!items.length) return ok(res, { items: [] });

  const cart = (await Cart.findOne({ user: req.user._id })) || new Cart({ user: req.user._id, items: [] });
  for (const item of items) {
    if (!item?.product || !item?.size || !item?.color) continue;
    const existing = cart.items.find((i) => String(i.product) === String(item.product) && i.size === item.size && i.color === item.color);
    if (existing) existing.qty = Math.min(10, existing.qty + Math.min(10, Number(item.qty) || 1));
    else cart.items.push({ product: item.product, size: String(item.size), color: String(item.color), qty: Math.min(10, Math.max(1, Number(item.qty) || 1)) });
  }
  await cart.save();
  return ok(res, { items: cart.items });
});

export const accountSummary = asyncHandler(async (req, res) => {
  const [cart, wishlist] = await Promise.all([
    Cart.findOne({ user: req.user._id }).populate('items.product', 'name slug images price discountPrice'),
    Wishlist.findOne({ user: req.user._id }).populate('products', 'name slug images price discountPrice'),
  ]);
  return ok(res, {
    user: req.user.toPublic(),
    cart: cart?.items || [],
    wishlist: wishlist?.products || [],
  });
});
