import mongoose from 'mongoose';

const variantSchema = new mongoose.Schema({
  color: { type: String, required: true, trim: true, maxlength: 40 },
  size: { type: String, required: true, trim: true, maxlength: 8 },
  stock: { type: Number, required: true, min: 0, max: 100000, default: 0 },
  sku: { type: String, trim: true, maxlength: 40 },
}, { _id: true });

const colorSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 40 },
  hex: { type: String, required: true, match: /^#[0-9a-fA-F]{6}$/ },
  image: { type: String, trim: true },
}, { _id: false });

const productSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 120 },
  slug: { type: String, required: true, unique: true, index: true },
  sku: { type: String, trim: true, maxlength: 40 },
  description: { type: String, required: true, trim: true, maxlength: 4000 },
  shortDescription: { type: String, trim: true, maxlength: 240 },
  brand: { type: mongoose.Schema.Types.ObjectId, ref: 'Brand', required: true, index: true },
  category: { type: mongoose.Schema.Types.ObjectId, ref: 'Category', required: true, index: true },
  gender: { type: String, enum: ['men', 'women', 'kids', 'unisex'], required: true, index: true },
  price: { type: Number, required: true, min: 1, max: 1000000 },
  discountPrice: { type: Number, min: 0, max: 1000000, default: null },
  currency: { type: String, default: 'USD', maxlength: 3 },
  images: { type: [String], default: [] },
  model3d: {
    url: { type: String, trim: true },
    poster: { type: String, trim: true },
    license: { type: String, trim: true, maxlength: 200 },
  },
  colors: { type: [colorSchema], default: [] },
  sizes: { type: [String], default: [] },
  variants: { type: [variantSchema], default: [] },
  specs: { upper: String, sole: String, weight: String, drop: String, cushioning: String },
  tags: { type: [String], default: [], index: true },
  rating: { type: Number, default: 0, min: 0, max: 5 },
  numReviews: { type: Number, default: 0, min: 0 },
  soldCount: { type: Number, default: 0, min: 0 },
  featured: { type: Boolean, default: false, index: true },
  newArrival: { type: Boolean, default: false, index: true },
  active: { type: Boolean, default: true, index: true },
}, { timestamps: true });

productSchema.index({ name: 'text', description: 'text', tags: 'text' });
productSchema.index({ price: 1 });
productSchema.index({ createdAt: -1 });

productSchema.virtual('effectivePrice').get(function effectivePrice() {
  return this.discountPrice && this.discountPrice < this.price ? this.discountPrice : this.price;
});

productSchema.virtual('discountPercent').get(function discountPercent() {
  if (!this.discountPrice || this.discountPrice >= this.price) return 0;
  return Math.round(((this.price - this.discountPrice) / this.price) * 100);
});

productSchema.virtual('totalStock').get(function totalStock() {
  // Queries that select a subset of fields leave variants out; never throw on that.
  return (this.variants || []).reduce((sum, v) => sum + v.stock, 0);
});

productSchema.set('toJSON', { virtuals: true });
productSchema.set('toObject', { virtuals: true });

export default mongoose.models.Product || mongoose.model('Product', productSchema);
