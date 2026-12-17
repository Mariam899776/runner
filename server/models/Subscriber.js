import mongoose from 'mongoose';

const subscriberSchema = new mongoose.Schema({
  email: { type: String, required: true, unique: true, lowercase: true, trim: true, maxlength: 120 },
  source: { type: String, trim: true, maxlength: 40, default: 'footer' },
  active: { type: Boolean, default: true },
}, { timestamps: true });

export default mongoose.models.Subscriber || mongoose.model('Subscriber', subscriberSchema);
