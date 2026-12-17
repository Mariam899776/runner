import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import { forbidden, unauthorized } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const COOKIE = 'runner_token';

export function signToken(user) {
  return jwt.sign(
    { sub: String(user._id), role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );
}

export function setAuthCookie(res, token) {
  const parts = [
    `${COOKIE}=${token}`,
    'Path=/',
    'HttpOnly',
    'SameSite=Lax',
    `Max-Age=${60 * 60 * 24 * 7}`,
  ];
  if (process.env.NODE_ENV === 'production') parts.push('Secure');
  res.append('Set-Cookie', parts.join('; '));
}

export function clearAuthCookie(res) {
  res.append('Set-Cookie', `${COOKIE}=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0`);
}

function readToken(req) {
  const header = req.headers.authorization || '';
  if (header.startsWith('Bearer ')) return header.slice(7).trim();
  return req.cookies?.[COOKIE] || null;
}

/** Attaches req.user when a valid token is present; never blocks the request. */
export const optionalAuth = asyncHandler(async (req, res, next) => {
  const token = readToken(req);
  if (!token) return next();
  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(payload.sub);
    if (user && user.isActive) req.user = user;
  } catch {
    // An expired or tampered token is treated as signed out, not as an error.
  }
  return next();
});

export const requireAuth = asyncHandler(async (req, res, next) => {
  if (!req.user) throw unauthorized();
  return next();
});

/** Every admin route goes through this: the role is re-read from the database. */
export const requireAdmin = asyncHandler(async (req, res, next) => {
  if (!req.user) throw unauthorized();
  const fresh = await User.findById(req.user._id).select('role isActive');
  if (!fresh || !fresh.isActive) throw unauthorized('Your account is not active.');
  if (fresh.role !== 'admin') throw forbidden('This area is for store admins.');
  return next();
});

export const AUTH_COOKIE = COOKIE;
