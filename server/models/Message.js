import mongoose from 'mongoose';

const messageSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 80 },
  email: { type: String, required: true, trim: true, lowercase: true, maxlength: 120 },
  subject: { type: String, trim: true, maxlength: 120 },
  body: { type: String, required: true, trim: true, minlength: 4, maxlength: 2000 },
  status: { type: String, enum: ['new', 'read', 'answered'], default: 'new', index: true },
}, { timestamps: true });

export default mongoose.models.Message || mongoose.model('Message', messageSchema);
