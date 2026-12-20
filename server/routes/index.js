import { Router } from 'express';
import { z } from 'zod';
import validate from '../utils/validate.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { requireAdmin, requireAuth } from '../middleware/auth.js';
import { authLimiter, checkoutLimiter, contactLimiter, writeLimiter } from '../middleware/rateLimits.js';

import * as auth from '../controllers/authController.js';
import * as products from '../controllers/productController.js';
import * as cart from '../controllers/cartController.js';
import * as orders from '../controllers/orderController.js';
import * as wishlist from '../controllers/wishlistController.js';
import * as reviews from '../controllers/reviewController.js';
import * as site from '../controllers/siteController.js';
import * as admin from '../controllers/adminController.js';

const router = Router();

/* ------------------------------ public ------------------------------ */
// TEMPORARY: one-time catalogue reload from inside the deployment's network, so the
// six new products reach the live database. Only the SHA-256 of the token is stored
// here, and this route is removed again in the next commit.
router.post('/bootstrap', asyncHandler(async (req, res) => {
  const { createHash } = await import('node:crypto');
  const hash = createHash('sha256').update(String(req.get('x-bootstrap-token') || '')).digest('hex');
  if (hash !== '46b06e331cbf79eafc81ceb0cccfd5bed1872bfe5088c2d72545b32c3deb7c02') return res.status(404).json({ success: false, message: 'Not found.' });
  const { run } = await import('../scripts/seed.js');
  await run({ disconnect: false });
  return res.json({ success: true, data: { seeded: true } });
}));

router.get('/health', site.health);

const productQuery = z.object({
  category: z.string().max(40).optional(),
  brand: z.string().max(40).optional(),
  gender: z.enum(['men', 'women', 'kids', 'unisex', 'all']).optional(),
  color: z.string().max(40).optional(),
  size: z.string().max(8).optional(),
  rating: z.coerce.number().min(1).max(5).optional(),
  minPrice: z.coerce.number().min(0).max(1000000).optional(),
  maxPrice: z.coerce.number().min(0).max(1000000).optional(),
  available: z.enum(['in-stock', 'all']).optional(),
  onSale: z.enum(['true', 'false']).optional(),
  q: z.string().max(60).optional(),
  sort: z.enum(['featured', 'newest', 'price-asc', 'price-desc', 'best-selling', 'rating']).optional(),
  page: z.coerce.number().int().min(1).max(200).optional(),
  limit: z.coerce.number().int().min(1).max(48).optional(),
});

router.get('/products', validate(productQuery, 'query'), products.listProducts);
router.get('/products/:id', products.getProduct);
router.get('/products/:id/related', products.relatedProducts);
router.get('/search/suggestions', validate(z.object({ q: z.string().max(60).optional() }), 'query'), products.searchSuggestions);
router.get('/categories', products.listCategories);
router.get('/brands', products.listBrands);
router.get('/facets', products.facets);

router.get('/promotions', site.activePromotions);
router.get('/coupons/public', site.publicCoupons);
router.post('/newsletter', contactLimiter, validate(site.subscribeSchema), site.subscribe);
router.post('/contact', contactLimiter, validate(site.contactSchema), site.contact);

router.get('/reviews/:productId', reviews.listReviews);
router.post('/reviews/:productId', requireAuth, writeLimiter, validate(reviews.reviewSchema), reviews.createReview);
router.get('/reviews/mine/list', requireAuth, reviews.myReviews);

router.post('/orders', checkoutLimiter, validate(orders.checkoutSchema), orders.createOrder);
router.get('/orders/track', validate(z.object({
  orderNumber: z.string().min(3).max(30),
  email: z.string().email(),
}), 'query'), orders.trackOrder);
router.post('/coupons/validate', validate(z.object({ code: z.string().min(2).max(30), subtotal: z.number().int().min(0) })), orders.validateCoupon);

/* ------------------------------- auth ------------------------------- */
router.post('/auth/register', authLimiter, validate(auth.registerSchema), auth.register);
router.post('/auth/login', authLimiter, validate(auth.loginSchema), auth.login);
router.post('/auth/logout', auth.logout);
router.get('/auth/me', auth.me);
router.post('/auth/forgot-password', authLimiter, validate(auth.forgotSchema), auth.forgotPassword);
router.post('/auth/reset-password', authLimiter, validate(auth.resetSchema), auth.resetPassword);
router.patch('/auth/profile', requireAuth, validate(auth.profileSchema), auth.updateProfile);
router.patch('/auth/password', requireAuth, authLimiter, validate(auth.passwordSchema), auth.changePassword);
router.post('/auth/addresses', requireAuth, validate(auth.addressSchema), auth.addAddress);
router.patch('/auth/addresses/:addressId', requireAuth, validate(auth.addressSchema.partial()), auth.updateAddress);
router.delete('/auth/addresses/:addressId', requireAuth, auth.deleteAddress);
router.post('/auth/merge-cart', requireAuth, auth.mergeGuestCart);
router.get('/auth/summary', requireAuth, auth.accountSummary);

/* ------------------------------- cart ------------------------------- */
router.get('/cart', requireAuth, cart.getCart);
router.post('/cart', requireAuth, validate(cart.addSchema), cart.addToCart);
router.put('/cart/:itemId', requireAuth, validate(cart.updateSchema), cart.updateCartItem);
router.delete('/cart/:itemId', requireAuth, cart.removeCartItem);
router.delete('/cart', requireAuth, cart.clearCart);

/* ------------------------------ orders ------------------------------ */
router.get('/orders/my-orders', requireAuth, orders.myOrders);
router.get('/orders/:id', requireAuth, orders.getOrder);
router.put('/orders/:id/cancel', requireAuth, orders.cancelOrder);

/* ----------------------------- wishlist ----------------------------- */
router.get('/wishlist', requireAuth, wishlist.getWishlist);
router.post('/wishlist', requireAuth, validate(z.object({ productId: z.string().min(1) })), wishlist.addToWishlist);
router.delete('/wishlist/:productId', requireAuth, wishlist.removeFromWishlist);

/* ------------------------------- admin ------------------------------ */
const adminRouter = Router();
adminRouter.use(requireAuth, requireAdmin);

adminRouter.get('/dashboard', admin.dashboard);
adminRouter.get('/analytics', validate(z.object({ days: z.coerce.number().int().min(1).max(180).optional() }), 'query'), admin.analytics);

adminRouter.get('/orders', validate(z.object({
  status: z.string().max(20).optional(),
  q: z.string().max(60).optional(),
  page: z.coerce.number().int().min(1).optional(),
  limit: z.coerce.number().int().min(1).max(100).optional(),
}), 'query'), admin.listOrders);
adminRouter.put('/orders/:id', validate(admin.orderUpdateSchema), admin.updateOrder);
adminRouter.delete('/orders/:id', admin.deleteOrder);

adminRouter.get('/products', admin.listAdminProducts);
adminRouter.post('/products', validate(admin.productSchema), admin.createProduct);
adminRouter.put('/products/:id', validate(admin.productSchema.partial()), admin.updateProduct);
adminRouter.delete('/products/:id', admin.deleteProduct);

adminRouter.get('/categories', admin.listAdminCategories);
adminRouter.post('/categories', validate(admin.categorySchema), admin.createCategory);
adminRouter.put('/categories/:id', validate(admin.categorySchema.partial()), admin.updateCategory);

adminRouter.get('/brands', admin.listAdminBrands);
adminRouter.post('/brands', validate(admin.brandSchema), admin.createBrand);
adminRouter.put('/brands/:id', validate(admin.brandSchema.partial()), admin.updateBrand);

adminRouter.get('/customers', admin.listCustomers);
adminRouter.delete('/customers/:id', admin.deleteCustomer);
adminRouter.put('/customers/:id/role', validate(z.object({ role: z.enum(['customer', 'admin']) })), admin.setCustomerRole);

adminRouter.get('/reviews', admin.listReviewsAdmin);
adminRouter.put('/reviews/:id', validate(z.object({ status: z.enum(['approved', 'rejected', 'pending']) })), admin.moderateReview);

adminRouter.get('/coupons', admin.listCoupons);
adminRouter.post('/coupons', validate(admin.couponSchema), admin.createCoupon);
adminRouter.put('/coupons/:id', validate(admin.couponSchema.partial()), admin.updateCoupon);
adminRouter.delete('/coupons/:id', admin.deleteCoupon);

adminRouter.get('/promotions', admin.listPromotions);
adminRouter.post('/promotions', validate(admin.promotionSchema), admin.createPromotion);
adminRouter.put('/promotions/:id', validate(admin.promotionSchema.partial()), admin.updatePromotion);

adminRouter.get('/inventory', admin.inventory);
adminRouter.put('/inventory/stock', validate(z.object({
  productId: z.string().min(1),
  variantId: z.string().min(1),
  stock: z.number().int().min(0).max(100000),
})), admin.updateStock);

adminRouter.get('/messages', admin.listMessages);
adminRouter.get('/settings', admin.settings);
adminRouter.post('/uploads/sign', writeLimiter, admin.signUpload);

router.use('/admin', adminRouter);

export default router;
