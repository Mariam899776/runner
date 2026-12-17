import rateLimit from 'express-rate-limit';

const message = { success: false, message: 'Too many attempts. Please wait a moment and try again.' };

const make = (windowMs, max, extra = {}) => rateLimit({
  windowMs,
  max,
  standardHeaders: true,
  legacyHeaders: false,
  message,
  ...extra,
});

export const authLimiter = make(10 * 60 * 1000, 20);
export const writeLimiter = make(10 * 60 * 1000, 60);
export const checkoutLimiter = make(10 * 60 * 1000, 20);
export const publicLimiter = make(60 * 1000, 240);
export const contactLimiter = make(60 * 60 * 1000, 8);
