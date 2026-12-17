import mongoose from 'mongoose';

const reviewSchema = new mongoose.Schema({
  product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true, index: true },
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  order: { type: mongoose.Schema.Types.ObjectId, ref: 'Order' },
  name: { type: String, required: true, trim: true, maxlength: 60 },
  rating: { type: Number, required: true, min: 1, max: 5 },
  title: { type: String, trim: true, maxlength: 90 },
  body: { type: String, required: true, trim: true, minlength: 4, maxlength: 1200 },
  verifiedPurchase: { type: Boolean, default: false },
  status: { type: String, enum: ['pending', 'approved', 'rejected'], default: 'approved', index: true },
}, { timestamps: true });

// One review per customer per product.
reviewSchema.index({ product: 1, user: 1 }, { unique: true });

reviewSchema.statics.recalculate = async function recalculate(productId) {
  const rows = await this.aggregate([
    { $match: { product: new mongoose.Types.ObjectId(productId), status: 'approved' } },
    { $group: { _id: '$product', avg: { $avg: '$rating' }, count: { $sum: 1 } } },
  ]);
  const stats = rows[0] || { avg: 0, count: 0 };
  await mongoose.model('Product').updateOne(
    { _id: productId },
    { rating: Math.round(stats.avg * 10) / 10, numReviews: stats.count }
  );
};

export default mongoose.models.Review || mongoose.model('Review', reviewSchema);
