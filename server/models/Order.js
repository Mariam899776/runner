import mongoose from 'mongoose';
import crypto from 'node:crypto';

const orderItemSchema = new mongoose.Schema({
  product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
  name: { type: String, required: true },
  slug: { type: String, required: true },
  image: { type: String },
  color: { type: String, required: true },
  size: { type: String, required: true },
  qty: { type: Number, required: true, min: 1, max: 10 },
  price: { type: Number, required: true, min: 0 },
}, { _id: true });

const orderSchema = new mongoose.Schema({
  orderNumber: { type: String, unique: true, index: true },
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', index: true },
  customer: {
    name: { type: String, required: true, trim: true, maxlength: 80 },
    email: { type: String, required: true, trim: true, lowercase: true, maxlength: 120 },
    phone: { type: String, required: true, trim: true, maxlength: 24 },
  },
  shippingAddress: {
    country: { type: String, required: true, trim: true, maxlength: 60 },
    city: { type: String, required: true, trim: true, maxlength: 60 },
    area: { type: String, trim: true, maxlength: 60 },
    address: { type: String, required: true, trim: true, maxlength: 240 },
    building: { type: String, trim: true, maxlength: 20 },
    apartment: { type: String, trim: true, maxlength: 20 },
    instructions: { type: String, trim: true, maxlength: 240 },
  },
  items: { type: [orderItemSchema], validate: (v) => Array.isArray(v) && v.length > 0 },
  deliveryMethod: { type: String, enum: ['standard', 'express'], default: 'standard' },
  shippingFee: { type: Number, required: true, min: 0 },
  subtotal: { type: Number, required: true, min: 0 },
  discount: { type: Number, default: 0, min: 0 },
  couponCode: { type: String, trim: true, maxlength: 30 },
  total: { type: Number, required: true, min: 0 },
  paymentMethod: { type: String, enum: ['cod', 'stripe'], default: 'cod' },
  paymentStatus: { type: String, enum: ['unpaid', 'paid', 'refunded', 'failed'], default: 'unpaid' },
  paymentIntentId: { type: String, trim: true },
  status: {
    type: String,
    enum: ['pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled'],
    default: 'pending',
    index: true,
  },
  statusHistory: [{
    status: String,
    at: { type: Date, default: Date.now },
    note: String,
    by: String,
  }],
  trackingNumber: { type: String, trim: true, maxlength: 40 },
  cancelledAt: Date,
}, { timestamps: true });

orderSchema.pre('validate', function setNumber(next) {
  if (!this.orderNumber) {
    const stamp = new Date().toISOString().slice(2, 10).replace(/-/g, '');
    this.orderNumber = `RN-${stamp}-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;
  }
  next();
});

export default mongoose.models.Order || mongoose.model('Order', orderSchema);
