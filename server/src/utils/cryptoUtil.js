import CryptoJS from 'crypto-js';
const keySecret = process.env.JWT_SECRET;

export function encryptMessage(text, deviceSecret) {
  if (!text) return '';
  return CryptoJS.AES.encrypt(text, deviceSecret || keySecret).toString();
}

export function decryptMessage(ciphertext, deviceSecret) {
  // ✅ Handle null/undefined ciphertext
  if (!ciphertext) {
    console.warn('⚠️ Cannot decrypt: ciphertext is null/undefined');
    return '';
  }

  try {
    const bytes = CryptoJS.AES.decrypt(ciphertext, deviceSecret || keySecret);
    const decrypted = bytes.toString(CryptoJS.enc.Utf8);
    
    if (!decrypted) {
      console.error('❌ Decryption failed - empty result for:', ciphertext.substring(0, 30));
      console.error('🔑 Used deviceSecret:', deviceSecret ? 'provided' : 'fallback to JWT_SECRET');
    }
    
    return decrypted;
  } catch (err) {
    console.error('❌ Decryption error:', err.message);
    console.error('Ciphertext:', ciphertext);
    console.error('DeviceSecret provided:', !!deviceSecret);
    return '';
  }
}
