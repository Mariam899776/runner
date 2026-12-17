import mongoose from 'mongoose';

const promotionSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true, maxlength: 90 },
  subtitle: { type: String, trim: true, maxlength: 160 },
  code: { type: String, trim: true, uppercase: true, maxlength: 30 },
  ctaLabel: { type: String, trim: true, maxlength: 40, default: 'Shop now' },
  ctaHref: { type: String, trim: true, maxlength: 200, default: '/shop' },
  placement: { type: String, enum: ['topbar', 'hero', 'banner'], default: 'banner' },
  startsAt: Date,
  endsAt: Date,
  active: { type: Boolean, default: true },
}, { timestamps: true });

export default mongoose.models.Promotion || mongoose.model('Promotion', promotionSchema);
