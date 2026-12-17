import mongoose from 'mongoose';

const brandSchema = new mongoose.Schema({
  name: { type: String, required: true, unique: true, trim: true, maxlength: 60 },
  slug: { type: String, required: true, unique: true, index: true },
  description: { type: String, trim: true, maxlength: 400 },
  logo: { type: String, trim: true },
  active: { type: Boolean, default: true },
}, { timestamps: true });

export default mongoose.models.Brand || mongoose.model('Brand', brandSchema);
