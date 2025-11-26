import User from '../models/User.js';
import Session from '../models/Session.js';
import Device from '../models/Device.js';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { v4 as uuidv4 } from 'uuid';
import { redis } from '../server.js';
import { generateQRCodeString } from '../utils/generateQR.js';

const QR_TOKEN_TTL = Number(process.env.QR_TOKEN_TTL || 60); // fallback to 60 sec

// REGISTER
export const register = async (req, res) => {
  const { email, password } = req.body;
  try {
    const hash = await bcrypt.hash(password, 10);
    const user = await User.create({ email, password: hash });
    return res.status(201).json({ success: true, userId: user._id });
  } catch (err) {
    console.error(err);
    return res.status(400).json({ error: 'Registration failed' });
  }
};

// LOGIN
export const login = async (req, res) => {
  const { email, password, deviceId, publicKey } = req.body;

  const user = await User.findOne({ email });
  if (!user || !(await bcrypt.compare(password, user.password))) {
    return res.status(401).json({ error: 'Invalid credentials' });
  }

  const sessionId = uuidv4();
  const token = jwt.sign(
    { id: user._id, deviceId, sessionId },
    process.env.JWT_SECRET,
    { expiresIn: '15m' }
  );

  await Session.create({
    user: user._id,
    device: deviceId,
    token,
    expiresAt: new Date(Date.now() + 15 * 60 * 1000)
  });

  if (deviceId && publicKey) {
    await Device.updateOne(
      { user: user._id, deviceId },
      { $set: { publicKey } },
      { upsert: true }
    );
  }

  return res.json({ token, userId: user._id });
};

// GENERATE QR LOGIN TOKEN
export const qrToken = async (req, res) => {
  if (!req.user || !req.user.userId) {
    return res.status(401).json({ error: 'User not authenticated' });
  }
  const { userId } = req.user;
  const token = uuidv4();
  await redis.setEx(`qrtoken:${token}`, QR_TOKEN_TTL, userId);

  const qrString = `chatapp-login:${token}`;
  const qrCodeString = await generateQRCodeString(qrString);

  return res.json({ qrToken: token, qrCode: qrCodeString });
};

// MOBILE QR LOGIN
export const mobileQrLogin = async (req, res) => {
  const { qrToken, deviceId, publicKey } = req.body;
  if (!qrToken || !deviceId) {
    return res.status(400).json({ error: 'Missing qrToken or deviceId' });
  }

  const userId = await redis.get(`qrtoken:${qrToken}`);
  if (!userId) return res.status(401).json({ error: 'QR token invalid/expired' });

  await redis.del(`qrtoken:${qrToken}`);

  const sessionId = uuidv4();
  const token = jwt.sign(
    { id: userId, deviceId, sessionId },
    process.env.JWT_SECRET,
    { expiresIn: '15m' }
  );

  await Session.create({
    user: userId,
    device: deviceId,
    token,
    expiresAt: new Date(Date.now() + 15 * 60 * 1000)
  });

  if (publicKey) {
    await Device.updateOne(
      { user: userId, device: deviceId },
      { $set: { publicKey } },
      { upsert: true }
    );
  }

  return res.json({ token, userId });
};

// LOGOUT
export const logout = async (req, res) => {
  const token = req.token;
  if (!token) return res.status(400).json({ error: 'No token provided' });

  await Session.deleteOne({ token });
  return res.json({ success: true });
};
