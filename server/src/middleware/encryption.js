import CryptoJS from 'crypto-js';

// Encrypt a message with a device-specific key
export function encryptMessage(text, deviceSecret) {
  return CryptoJS.AES.encrypt(text, deviceSecret).toString();
}

// Decrypt a message with a device-specific key
export function decryptMessage(ciphertext, deviceSecret) {
  try {
    const bytes = CryptoJS.AES.decrypt(ciphertext, deviceSecret);
    return bytes.toString(CryptoJS.enc.Utf8);
  } catch {
        console.error('Decryption error:', err.message);
    return '';
  }
}
