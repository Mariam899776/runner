import mongoose from 'mongoose';

const categorySchema = new mongoose.Schema({
  name: { type: String, required: true, unique: true, trim: true, maxlength: 60 },
  slug: { type: String, required: true, unique: true, index: true },
  description: { type: String, trim: true, maxlength: 400 },
  image: { type: String, trim: true },
  kind: { type: String, enum: ['sport', 'lifestyle', 'collection'], default: 'sport' },
  order: { type: Number, default: 0 },
  active: { type: Boolean, default: true },
}, { timestamps: true });

export default mongoose.models.Category || mongoose.model('Category', categorySchema);
