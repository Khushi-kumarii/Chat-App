import mongoose from 'mongoose';

const deviceSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  deviceId: { type: String },
  publicKey: { type: String }, // For end-to-end crypto (e.g. Curve25519, RSA, ECDSA public keys)
  createdAt: { type: Date, default: Date.now }
});

export default mongoose.model('Device', deviceSchema);
