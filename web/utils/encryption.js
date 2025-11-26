import CryptoJS from "crypto-js";

const OLD_DEVICE_SECRET = "webdev-id";       // old messages
const NEW_DEVICE_SECRET = "webdevicesecret"; // new messages

/**
 * Tries to decrypt a ciphertext using both old and new keys.
 * Returns plaintext if successful, otherwise empty string.
 */
export function decryptFallback(ciphertext) {
  if (!ciphertext) return "";

  const keys = [OLD_DEVICE_SECRET, NEW_DEVICE_SECRET];
  for (const key of keys) {
    try {
      const bytes = CryptoJS.AES.decrypt(ciphertext, key);
      const text = bytes.toString(CryptoJS.enc.Utf8);
      if (text) return text;
    } catch {}
  }
  return "";
}

/**
 * Encrypt a message using a given key.
 */
export function encryptMessage(text, deviceSecret) {
  return CryptoJS.AES.encrypt(text, deviceSecret).toString();
}

/**
 * Decrypt a message using a specific key.
 */
export function decryptMessage(ciphertext, deviceSecret) {
  if (!ciphertext) return "";
  try {
    const bytes = CryptoJS.AES.decrypt(ciphertext, deviceSecret);
    return bytes.toString(CryptoJS.enc.Utf8);
  } catch {
    return "";
  }
}
