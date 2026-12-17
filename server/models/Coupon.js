import mongoose from 'mongoose';

const couponSchema = new mongoose.Schema({
  code: { type: String, required: true, unique: true, uppercase: true, trim: true, maxlength: 30 },
  type: { type: String, enum: ['percent', 'fixed'], required: true },
  value: { type: Number, required: true, min: 1 },
  minSubtotal: { type: Number, default: 0, min: 0 },
  maxUses: { type: Number, default: 0, min: 0 },
  usedCount: { type: Number, default: 0, min: 0 },
  expiresAt: Date,
  active: { type: Boolean, default: true },
  description: { type: String, trim: true, maxlength: 160 },
}, { timestamps: true });

couponSchema.methods.isUsable = function isUsable(subtotal) {
  if (!this.active) return { ok: false, reason: 'This code is not active.' };
  if (this.expiresAt && this.expiresAt < new Date()) return { ok: false, reason: 'This code has expired.' };
  if (this.maxUses > 0 && this.usedCount >= this.maxUses) return { ok: false, reason: 'This code has been fully used.' };
  if (subtotal < this.minSubtotal) {
    return { ok: false, reason: `Spend at least $${(this.minSubtotal / 100).toFixed(2)} to use this code.` };
  }
  return { ok: true };
};

couponSchema.methods.amountFor = function amountFor(subtotal) {
  const raw = this.type === 'percent' ? Math.round((subtotal * this.value) / 100) : this.value;
  return Math.min(raw, subtotal);
};

export default mongoose.models.Coupon || mongoose.model('Coupon', couponSchema);
