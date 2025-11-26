import jwt from 'jsonwebtoken';
import Session from '../models/Session.js';

export const tokenRefreshMiddleware = async (req, res, next) => {
  const { token } = req;
  const session = await Session.findOne({ token });
  if (!session) return res.status(401).json({ error: 'Session expired' });

  if (session.expiresAt - Date.now() < 2 * 60 * 1000) { // less than 2 minutes left
    const decoded = jwt.decode(token);
    const newToken = jwt.sign({
      id: decoded.id,
      deviceId: decoded.deviceId,
      sessionId: decoded.sessionId
    }, process.env.JWT_SECRET, { expiresIn: '15m' });

    session.token = newToken;
    session.expiresAt = new Date(Date.now() + 15 * 60 * 1000);
    await session.save();

    req.token = newToken;
    res.setHeader('X-Session-Token', newToken);
  }

  next();
};
