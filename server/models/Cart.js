import mongoose from 'mongoose';

const cartItemSchema = new mongoose.Schema({
  product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
  color: { type: String, required: true, trim: true, maxlength: 40 },
  size: { type: String, required: true, trim: true, maxlength: 8 },
  qty: { type: Number, required: true, min: 1, max: 10, default: 1 },
}, { _id: true, timestamps: { createdAt: true, updatedAt: false } });

const cartSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true, index: true },
  items: { type: [cartItemSchema], default: [] },
}, { timestamps: true });

export default mongoose.models.Cart || mongoose.model('Cart', cartSchema);
