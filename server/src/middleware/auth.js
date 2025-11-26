import jwt from 'jsonwebtoken';
import Session from '../models/Session.js';
import Device from '../models/Device.js';
export const authMiddleware = async (req, res, next) => {
  const bearer = req.headers.authorization;
  if (!bearer) return res.status(401).json({ error: "No token" });

  const token = bearer.split(" ")[1];
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const session = await Session.findOne({ token });
    if (!session || session.expiresAt < Date.now()) {
      return res.status(401).json({ error: "Session expired" });
    }
    req.user = { userId: decoded.id, deviceId: decoded.deviceId, sessionId: decoded.sessionId };
    req.token = token;
    next();
  } catch (err) {
    console.error(err);
    return res.status(401).json({ error: "Invalid token" });
  }
};
