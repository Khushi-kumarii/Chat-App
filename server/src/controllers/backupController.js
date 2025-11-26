import Message from '../models/Message.js';
import { encryptMessage } from '../utils/cryptoUtil.js';

// EXPORT BACKUP
export const exportBackup = async (req, res) => {
  const userId = req.user.userId;
  const messages = await Message.find({ user: userId }).sort({ timestamp: 1 });

  // send raw stored ciphertext without touching it
  res.json({ backup: messages });
};

// IMPORT BACKUP
export const importBackup = async (req, res) => {
  const userId = req.user.userId;
  const { backup } = req.body;
  const deviceSecret = req.headers['x-device-secret'];


  if (!Array.isArray(backup))
    return res.status(400).json({ error: "Invalid backup payload" });

  if (!deviceSecret) {
    return res.status(400).json({ error: 'Missing deviceSecret for import' });
  }

  // remove existing user messages
  await Message.deleteMany({ user: userId });


  // restore backup
  const restored = backup.map((msg, idx) => {
    let finalCiphertext = msg.ciphertext;

    // ✅ If backup has plain 'message' field, encrypt it
    if (!finalCiphertext && msg.message) {
      console.log(`🔐 Encrypting message ${idx}: "${msg.message}"`);
      finalCiphertext = encryptMessage(msg.message, deviceSecret);
    }

    // ✅ Validate we have ciphertext
    if (!finalCiphertext) {
      console.warn(`⚠️ Message ${idx} has no content, skipping`);
      return null;
    }

    return {
      user: userId,
      sender: msg.sender || 'web',
      device: msg.device || "unknown",
      ciphertext: finalCiphertext,
      encrypted: true,
      timestamp: msg.timestamp ? new Date(msg.timestamp) : new Date()
    };
  });

  // ✅ Filter out null entries
  const validMessages = restored.filter(msg => msg !== null);

  console.log(`💾 Importing ${validMessages.length} valid messages (out of ${backup.length})`);

  if (validMessages.length > 0) {
    await Message.insertMany(validMessages);
    console.log('✅ Import complete');
  }

  res.json({ 
    success: true, 
    imported: validMessages.length,
    skipped: backup.length - validMessages.length
  });
};
