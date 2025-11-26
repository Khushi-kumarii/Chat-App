import mongoose from 'mongoose';

const messageSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  device: { type: String },
  sender: { type: String }, // 'web' or 'mobile'
  timestamp: { type: Date, default: Date.now },
  encrypted: { type: Boolean, default: true },
  ciphertext: { type: String }
});

export default mongoose.model('Message', messageSchema);
