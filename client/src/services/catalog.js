import { api, qs } from './api.js';

export const listProducts = (params, signal) => api.get(`/products${qs(params)}`, { signal });
export const getProduct = (id, signal) => api.get(`/products/${id}`, { signal });
export const getRelated = (id, signal) => api.get(`/products/${id}/related`, { signal });
export const getCategories = (signal) => api.get('/categories', { signal });
export const getBrands = (signal) => api.get('/brands', { signal });
export const getFacets = (signal) => api.get('/facets', { signal });
export const suggest = (q, signal) => api.get(`/search/suggestions${qs({ q })}`, { signal });
export const getPromotions = (signal) => api.get('/promotions', { signal });
export const getPublicCoupons = (signal) => api.get('/coupons/public', { signal });
export const listReviews = (productId, signal) => api.get(`/reviews/${productId}`, { signal });
export const addReview = (productId, body) => api.post(`/reviews/${productId}`, body);
export const subscribeNewsletter = (email, source) => api.post('/newsletter', { email, source });
export const sendContact = (body) => api.post('/contact', body);
export const trackOrder = (orderNumber, email, signal) => api.get(`/orders/track${qs({ orderNumber, email })}`, { signal });
export const validateCoupon = (code, subtotal) => api.post('/coupons/validate', { code, subtotal });
