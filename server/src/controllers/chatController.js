import Message from '../models/Message.js';
import { encryptMessage, decryptMessage } from '../utils/cryptoUtil.js';

// ✅ GET /chat - Fetch all messages
export const getMessages = async (req, res) => {
  const userId = req.user.userId;
  const deviceSecret = req.headers['x-device-secret'];

  
  if (!deviceSecret) return res.status(400).json({ error: 'Missing deviceSecret' });

  const messages = await Message.find({ user: userId }).sort({ timestamp: 1 });
  

  const formatted = messages.map((msg, idx) => {
    // ✅ Handle missing ciphertext
    if (!msg.ciphertext) {
      console.warn(`⚠️ Message ${idx} has no ciphertext:`, msg);
      return {
        sender: msg.sender || 'unknown',
        timestamp: msg.timestamp,
        message: '(Message data corrupted)',
        device: msg.device
      };
    }

    const decrypted = decryptMessage(msg.ciphertext, deviceSecret);
    
    console.log(`Message ${idx}:`, {
      ciphertext: msg.ciphertext.substring(0, 30) + '...',
      decrypted: decrypted || '(EMPTY)',
      sender: msg.sender
    });
    
    return {
      sender: msg.sender,
      timestamp: msg.timestamp,
      message: decrypted,
      device: msg.device
    };
  });

  res.json({ messages: formatted });
};

// ✅ POST /chat - Send new message
export const sendMessage = async (req, res) => {
  const userId = req.user.userId;
  const { sender, message, deviceId } = req.body;
  const deviceSecret = req.headers['x-device-secret'];
  
  console.log('📤 Sending message:', {
    sender,
    message,
    deviceId,
    hasDeviceSecret: !!deviceSecret
  });
  
  if (!deviceSecret) return res.status(400).json({ error: 'Missing deviceSecret' });
  if (!message || !message.trim()) {
    return res.status(400).json({ error: 'Message cannot be empty' });
  }

  const ciphertext = encryptMessage(message, deviceSecret);
  
  console.log('🔐 Encrypted:', {
    original: message,
    encrypted: ciphertext.substring(0, 30) + '...'
  });

  const msg = await Message.create({
    user: userId,
    sender,
    device: deviceId,
    ciphertext,
    encrypted: true,
    timestamp: new Date()
  });


  res.json({ success: true, messageId: msg._id });
};

// ✅ GET /chat/sync - Sync messages since timestamp
export const syncMessages = async (req, res) => {
  const userId = req.user.userId;
  const since = req.query.since ? new Date(req.query.since) : null;
  const deviceSecret = req.headers['x-device-secret'];
  
  if (!deviceSecret) return res.status(400).json({ error: 'Missing deviceSecret' });

  const messages = await Message.find({
    user: userId,
    ...(since && { timestamp: { $gt: since } })
  }).sort({ timestamp: 1 });

  const formatted = messages.map(msg => {
    if (!msg.ciphertext) {
      return {
        sender: msg.sender || 'unknown',
        timestamp: msg.timestamp,
        message: '(Message data corrupted)',
        device: msg.device
      };
    }

    return {
      sender: msg.sender,
      timestamp: msg.timestamp,
      message: decryptMessage(msg.ciphertext, deviceSecret),
      device: msg.device
    };
  });

  res.json({ messages: formatted });
};
