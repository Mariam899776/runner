import { api } from './api.js';

export const me = (signal) => api.get('/auth/me', { signal });
export const login = (email, password) => api.post('/auth/login', { email, password });
export const register = (body) => api.post('/auth/register', body);
export const logout = () => api.post('/auth/logout');
export const updateProfile = (body) => api.patch('/auth/profile', body);
export const changePassword = (body) => api.patch('/auth/password', body);
export const addAddress = (body) => api.post('/auth/addresses', body);
export const updateAddress = (id, body) => api.patch(`/auth/addresses/${id}`, body);
export const deleteAddress = (id) => api.del(`/auth/addresses/${id}`);
export const mergeGuestCart = (items) => api.post('/auth/merge-cart', { items });
export const forgotPassword = (email) => api.post('/auth/forgot-password', { email });
export const resetPassword = (token, password) => api.post('/auth/reset-password', { token, password });

export const getCart = () => api.get('/cart');
export const addToCart = (body) => api.post('/cart', body);
export const updateCartItem = (id, qty) => api.put(`/cart/${id}`, { qty });
export const removeCartItem = (id) => api.del(`/cart/${id}`);
export const clearCart = () => api.del('/cart');

export const getWishlist = () => api.get('/wishlist');
export const addWishlist = (productId) => api.post('/wishlist', { productId });
export const removeWishlist = (productId) => api.del(`/wishlist/${productId}`);

export const placeOrder = (body) => api.post('/orders', body);
export const myOrders = () => api.get('/orders/my-orders');
export const getOrder = (id) => api.get(`/orders/${id}`);
export const cancelOrder = (id) => api.put(`/orders/${id}/cancel`);
